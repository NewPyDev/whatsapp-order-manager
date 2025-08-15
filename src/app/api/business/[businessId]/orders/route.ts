import { NextRequest, NextResponse } from 'next/server';
import { getBusinessConfig, trackOrderProcessed, checkUsageLimits } from '@/lib/business-config';
import { fetchAndParseCSV, OrderData } from '@/lib/csv-parser';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  try {
    const { businessId } = await params;
    
    // Validate business ID
    const businessConfig = getBusinessConfig(businessId);
    if (!businessConfig) {
      return NextResponse.json(
        { error: 'Business not found', businessId },
        { status: 404 }
      );
    }

    // Check usage limits
    const usageLimits = checkUsageLimits(businessId);
    if (usageLimits.ordersExceeded) {
      return NextResponse.json(
        { 
          error: 'Order limit exceeded', 
          message: `You have reached your plan limit of ${businessConfig.subscription.ordersLimit} orders. Please upgrade your plan.`,
          currentUsage: businessConfig.subscription.currentUsage,
          limits: {
            orders: businessConfig.subscription.ordersLimit,
            messages: businessConfig.subscription.messagesLimit
          }
        },
        { status: 429 }
      );
    }

    // Get query parameters for filtering and pagination
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('search');
    const sortBy = url.searchParams.get('sortBy') || 'timestamp';
    const sortOrder = url.searchParams.get('sortOrder') || 'desc';

    // Fetch and parse CSV data
    const csvResult = await fetchAndParseCSV(businessConfig.googleSheetUrl);
    
    if (!csvResult.success) {
      return NextResponse.json(
        { 
          error: 'Failed to fetch orders', 
          message: csvResult.error,
          businessId,
          googleSheetUrl: businessConfig.googleSheetUrl 
        },
        { status: 500 }
      );
    }

    let orders = csvResult.data;

    // Apply filters
    if (status && status !== 'all') {
      orders = orders.filter(order => order.status === status);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      orders = orders.filter(order => 
        order.customerName.toLowerCase().includes(searchLower) ||
        order.product.toLowerCase().includes(searchLower) ||
        order.phone.includes(search) ||
        order.orderNumber.toLowerCase().includes(searchLower) ||
        (order.email && order.email.toLowerCase().includes(searchLower))
      );
    }

    // Apply sorting
    orders.sort((a, b) => {
      let aValue: any = a[sortBy as keyof OrderData];
      let bValue: any = b[sortBy as keyof OrderData];

      // Handle different data types
      if (sortBy === 'timestamp') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (sortBy === 'quantity' || sortBy === 'price') {
        aValue = Number(aValue) || 0;
        bValue = Number(bValue) || 0;
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }

      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedOrders = orders.slice(startIndex, endIndex);

    // Calculate statistics
    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length
    };

    // Track usage (only for successful requests)
    trackOrderProcessed(businessId);

    return NextResponse.json({
      success: true,
      data: paginatedOrders,
      pagination: {
        page,
        limit,
        total: orders.length,
        totalPages: Math.ceil(orders.length / limit),
        hasNext: endIndex < orders.length,
        hasPrev: page > 1
      },
      stats,
      business: {
        id: businessConfig.id,
        name: businessConfig.name,
        subscription: businessConfig.subscription
      },
      usageLimits: {
        ordersRemaining: usageLimits.ordersRemaining,
        messagesRemaining: usageLimits.messagesRemaining
      }
    });

  } catch (error) {
    console.error('Error in orders API:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  try {
    const { businessId } = await params;
    const body = await request.json();
    
    // Validate business ID
    const businessConfig = getBusinessConfig(businessId);
    if (!businessConfig) {
      return NextResponse.json(
        { error: 'Business not found', businessId },
        { status: 404 }
      );
    }

    // Handle different POST actions
    const { action, orderIds, newStatus, customMessage } = body;

    switch (action) {
      case 'updateStatus':
        if (!orderIds || !Array.isArray(orderIds) || !newStatus) {
          return NextResponse.json(
            { error: 'Missing required fields: orderIds and newStatus' },
            { status: 400 }
          );
        }

        // In a real implementation, you would update the status in your database
        // For now, we'll just return success
        return NextResponse.json({
          success: true,
          message: `Updated ${orderIds.length} orders to ${newStatus}`,
          updatedOrders: orderIds
        });

      case 'bulkConfirm':
        if (!orderIds || !Array.isArray(orderIds)) {
          return NextResponse.json(
            { error: 'Missing required field: orderIds' },
            { status: 400 }
          );
        }

        // Check message limits
        const usageLimits = checkUsageLimits(businessId);
        if (usageLimits.messagesExceeded) {
          return NextResponse.json(
            { 
              error: 'Message limit exceeded', 
              message: `You have reached your plan limit of ${businessConfig.subscription.messagesLimit} messages. Please upgrade your plan.`
            },
            { status: 429 }
          );
        }

        return NextResponse.json({
          success: true,
          message: `Prepared ${orderIds.length} confirmation messages`,
          orderIds,
          whatsappUrls: orderIds.map(id => ({
            orderId: id,
            url: `https://api.whatsapp.com/send?phone=PLACEHOLDER&text=${encodeURIComponent(customMessage || 'Order confirmed!')}`
          }))
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action', validActions: ['updateStatus', 'bulkConfirm'] },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Error in orders POST API:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
