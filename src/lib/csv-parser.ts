export interface OrderData {
  id: string;
  timestamp: string;
  customerName: string;
  phone: string;
  email?: string;
  product: string;
  quantity?: number;
  price?: number;
  notes?: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  orderNumber: string;
}

export interface CSVParseResult {
  success: boolean;
  data: OrderData[];
  error?: string;
  totalRows: number;
}

// Common CSV header mappings for flexibility
const HEADER_MAPPINGS: Record<string, string[]> = {
  customerName: ['name', 'customer_name', 'customer name', 'full name', 'fullname', 'client name'],
  phone: ['phone', 'phone_number', 'phone number', 'mobile', 'contact', 'whatsapp'],
  email: ['email', 'email_address', 'email address', 'e-mail'],
  product: ['product', 'item', 'product_name', 'product name', 'order', 'item name'],
  quantity: ['quantity', 'qty', 'amount', 'count'],
  price: ['price', 'cost', 'amount', 'total', 'value'],
  notes: ['notes', 'comments', 'remarks', 'additional info', 'message'],
  timestamp: ['timestamp', 'date', 'created_at', 'order_date', 'submission_time']
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
}

function findHeaderMapping(headers: string[], field: string): number {
  const possibleNames = HEADER_MAPPINGS[field] || [];
  
  for (let i = 0; i < headers.length; i++) {
    const normalizedHeader = normalizeHeader(headers[i]);
    
    // Exact match first
    if (normalizedHeader === field) return i;
    
    // Check against possible mappings
    for (const possibleName of possibleNames) {
      if (normalizedHeader === normalizeHeader(possibleName)) return i;
    }
  }
  
  return -1;
}

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 4);
  return `ORD-${timestamp}-${random}`.toUpperCase();
}

function cleanPhoneNumber(phone: string): string {
  if (!phone) return '';
  
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // If it starts with +, keep it
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // If it's a 10-digit number, assume it's US and add +1
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  
  // If it's 11 digits starting with 1, add +
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  // Otherwise, return as is with + prefix if it doesn't have one
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

export async function fetchAndParseCSV(csvUrl: string): Promise<CSVParseResult> {
  try {
    if (!csvUrl) {
      return {
        success: false,
        data: [],
        error: 'CSV URL is required',
        totalRows: 0
      };
    }

    // Convert Google Sheets URL to CSV export format if needed
    let processedUrl = csvUrl;
    if (csvUrl.includes('docs.google.com/spreadsheets')) {
      // Extract sheet ID and convert to CSV export URL
      const sheetIdMatch = csvUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (sheetIdMatch) {
        const sheetId = sheetIdMatch[1];
        processedUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
      }
    }

    const response = await fetch(processedUrl);
    
    if (!response.ok) {
      return {
        success: false,
        data: [],
        error: `Failed to fetch CSV: ${response.status} ${response.statusText}`,
        totalRows: 0
      };
    }

    const csvText = await response.text();
    return parseCSVText(csvText);
    
  } catch (error) {
    return {
      success: false,
      data: [],
      error: `Error fetching CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
      totalRows: 0
    };
  }
}

export function parseCSVText(csvText: string): CSVParseResult {
  try {
    if (!csvText.trim()) {
      return {
        success: false,
        data: [],
        error: 'CSV content is empty',
        totalRows: 0
      };
    }

    const lines = csvText.trim().split('\n');
    
    if (lines.length < 2) {
      return {
        success: false,
        data: [],
        error: 'CSV must have at least a header row and one data row',
        totalRows: lines.length
      };
    }

    // Parse headers
    const headers = parseCSVLine(lines[0]).map(h => h.replace(/"/g, ''));
    
    // Find column mappings
    const columnMappings = {
      customerName: findHeaderMapping(headers, 'customerName'),
      phone: findHeaderMapping(headers, 'phone'),
      email: findHeaderMapping(headers, 'email'),
      product: findHeaderMapping(headers, 'product'),
      quantity: findHeaderMapping(headers, 'quantity'),
      price: findHeaderMapping(headers, 'price'),
      notes: findHeaderMapping(headers, 'notes'),
      timestamp: findHeaderMapping(headers, 'timestamp')
    };

    // Validate required fields
    if (columnMappings.customerName === -1) {
      return {
        success: false,
        data: [],
        error: 'Customer name column not found. Expected headers: name, customer_name, etc.',
        totalRows: lines.length
      };
    }

    if (columnMappings.phone === -1) {
      return {
        success: false,
        data: [],
        error: 'Phone number column not found. Expected headers: phone, phone_number, etc.',
        totalRows: lines.length
      };
    }

    if (columnMappings.product === -1) {
      return {
        success: false,
        data: [],
        error: 'Product column not found. Expected headers: product, item, product_name, etc.',
        totalRows: lines.length
      };
    }

    // Parse data rows
    const orders: OrderData[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue; // Skip empty lines
      
      try {
        const values = parseCSVLine(line).map(v => v.replace(/"/g, '').trim());
        
        const customerName = values[columnMappings.customerName] || '';
        const phone = values[columnMappings.phone] || '';
        const product = values[columnMappings.product] || '';
        
        // Skip rows with missing required data
        if (!customerName || !phone || !product) {
          continue;
        }

        const order: OrderData = {
          id: `${i}-${Date.now()}`,
          timestamp: columnMappings.timestamp !== -1 ? 
            values[columnMappings.timestamp] || new Date().toISOString() : 
            new Date().toISOString(),
          customerName,
          phone: cleanPhoneNumber(phone),
          email: columnMappings.email !== -1 ? values[columnMappings.email] : undefined,
          product,
          quantity: columnMappings.quantity !== -1 ? 
            parseInt(values[columnMappings.quantity]) || 1 : 1,
          price: columnMappings.price !== -1 ? 
            parseFloat(values[columnMappings.price]) || undefined : undefined,
          notes: columnMappings.notes !== -1 ? values[columnMappings.notes] : undefined,
          status: 'pending',
          orderNumber: generateOrderNumber()
        };

        orders.push(order);
      } catch (rowError) {
        console.warn(`Error parsing row ${i + 1}:`, rowError);
        continue; // Skip problematic rows
      }
    }

    return {
      success: true,
      data: orders,
      totalRows: lines.length,
      error: orders.length === 0 ? 'No valid orders found in CSV' : undefined
    };

  } catch (error) {
    return {
      success: false,
      data: [],
      error: `Error parsing CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
      totalRows: 0
    };
  }
}

// Utility function to validate CSV URL format
export function validateCSVUrl(url: string): { valid: boolean; error?: string } {
  if (!url) {
    return { valid: false, error: 'URL is required' };
  }

  try {
    const urlObj = new URL(url);
    
    // Check if it's a Google Sheets URL
    if (urlObj.hostname === 'docs.google.com' && url.includes('/spreadsheets/')) {
      return { valid: true };
    }
    
    // Check if it's a direct CSV URL
    if (url.endsWith('.csv') || url.includes('export?format=csv')) {
      return { valid: true };
    }
    
    // Check if it's a valid HTTP/HTTPS URL
    if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
      return { valid: true };
    }
    
    return { valid: false, error: 'URL must be a Google Sheets link or direct CSV URL' };
    
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

// Generate sample CSV for testing
export function generateSampleCSV(): string {
  const headers = ['Timestamp', 'Customer Name', 'Phone Number', 'Email', 'Product', 'Quantity', 'Notes'];
  const sampleData = [
    ['2024-01-15 10:30:00', 'John Smith', '+1234567890', 'john@email.com', 'Wireless Headphones', '1', 'Black color preferred'],
    ['2024-01-15 11:45:00', 'Sarah Johnson', '+1987654321', 'sarah@email.com', 'Smartphone Case', '2', 'Blue and red colors'],
    ['2024-01-15 14:20:00', 'Mike Davis', '+1555123456', 'mike@email.com', 'Bluetooth Speaker', '1', 'Gift wrapping needed'],
    ['2024-01-15 16:10:00', 'Emily Brown', '+1444987654', 'emily@email.com', 'Laptop Stand', '1', 'Adjustable height']
  ];
  
  const csvLines = [headers.join(',')];
  sampleData.forEach(row => {
    csvLines.push(row.map(cell => `"${cell}"`).join(','));
  });
  
  return csvLines.join('\n');
}
