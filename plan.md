```markdown
# Detailed Implementation Plan for WhatsApp Order Confirmation Dashboard

This plan implements a free solution using a published Google Sheet CSV (populated by a Google Form) as the data source and the WhatsApp Web URL scheme for sending confirmation messages.

---

## 1. API Endpoint to Fetch Order Data

**File:** src/app/api/orders/route.ts  
**Changes / Steps:**
- Create an API route that reads the orders CSV from the published Google Sheet URL.  
- Read the environment variable (e.g., process.env.GOOGLE_ORDERS_CSV_URL) to get the CSV URL.  
- Use the Fetch API (with proper error handling) to retrieve the CSV content.
- Call a CSV parsing function (see section 2) to convert the CSV string into a JSON array.  
- Return the JSON output.  
- If the fetch or parsing fails, return a 500 status with an error message.

---

## 2. CSV Parsing Utility

**File:** src/lib/utils.ts  
**Changes / Steps:**
- Add a new function named `parseCSV` that accepts a CSV string and returns an array of order objects.
- Use simple string splitting by newline and comma. Assume that the first line contains headers such as “name”, “phone”, and “product”.
- Ensure robust error handling (e.g., try/catch) for malformed CSV content.
- Export this function for use in the API endpoint.

---

## 3. Dashboard Page for Viewing Orders

**File:** src/app/dashboard/page.tsx  
**Changes / Steps:**
- Create a new page component that acts as the dashboard for orders.
- Use React hooks (useState and useEffect) to fetch data from `/api/orders` when the component mounts.
- Display a modern, clean table or list that shows each order’s details: Customer Name, Phone Number, and Product.
- Include a “Send Confirmation” button in each row.

**UI/UX Considerations:**
- Design the UI using simple typography, generous spacing, and a responsive layout.
- Use semantic HTML (table or list) to ensure accessibility.
- Display a loading state while orders are being fetched and show an error alert if the fetch fails.

---

## 4. WhatsApp Confirmation Message Integration

**File:** src/app/dashboard/page.tsx (within the same component)  
**Changes / Steps:**
- In the “Send Confirmation” button’s `onClick` handler, build a WhatsApp URL using the client’s phone number and a pre-formatted message:
  - Example URL:  
    `https://api.whatsapp.com/send?phone=${order.phone}&text=${encodeURIComponent("Hello " + order.name + ", your order for " + order.product + " is confirmed.")}`
- Use `window.open(url, "_blank")` to redirect the seller (or automated process) to WhatsApp web.
- Validate that the phone number and order details are present; if not, disable the button or show an error.

---

## 5. Global Styling and Best Practices

**File:** src/app/globals.css  
**Changes / Steps:**
- Optionally add/update CSS to ensure the dashboard and table use modern styling (clear typography, margins, padding, and mobile responsiveness).
- Include graceful hover states for interactive elements.
- Ensure any images used (if needed in future) follow the guidelines with placeholder image URLs (not applicable to dashboards here).

---

## 6. Environment Configuration

**File:** next.config.ts and .env.local (to be created)  
**Changes / Steps:**
- Add an environment variable `GOOGLE_ORDERS_CSV_URL` in `.env.local` (document its required format in the README).
- Ensure that next.config.ts is configured to load environment variables if necessary.

---

## 7. Error Handling & Testing

**Error Handling:**
- In the API endpoint, catch and log errors, returning a 500 response when failures occur.
- In the dashboard UI, display error messages if the orders cannot be fetched.
- Validate user input and ensure WhatsApp URL construction gracefully handles missing data.

**Testing:**
- Use curl to test the API endpoint:
  ```bash
  curl -X GET http://localhost:3000/api/orders
  ```
- For UI testing, open the dashboard page and click “Send Confirmation” to verify the WhatsApp redirection works correctly.

---

## Summary

- Created an API endpoint (`src/app/api/orders/route.ts`) to fetch and parse the Google Sheet CSV using a utility from `src/lib/utils.ts`.  
- Developed a dashboard page (`src/app/dashboard/page.tsx`) displaying orders with key fields and an interactive “Send Confirmation” button.  
- Integrated a WhatsApp Web URL scheme to send pre-formatted confirmation messages based on order details.  
- Configured environment variables to securely manage the Google Sheet URL and ensured robust error handling and responsive UI design.  
- Testing instructions are provided via curl commands and browser validations.
