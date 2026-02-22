# Product Requirements Document (PRD) - FreshToCook

## 1. Product Overview
**FreshToCook** is a web-based e-commerce platform designed for selling fresh food products, specifically fish and chicken. The application enables customers to browse products, manage their cart, place orders, and track their order history. It also provides a dedicated Admin interface for managing products, orders, and users.

## 2. Target Audience
- **Customers:** Individuals looking to buy fresh fish and chicken online with home delivery.
- **Admins:** Store owners or managers who need to manage inventory, view sales, and process orders.

## 3. Technology Stack
- **Frontend:**
  - React 19 (Vite)
  - TypeScript
  - Tailwind CSS (v4)
  - React Router DOM (v7, HashRouter)
  - Lucide React (Icons)
  - Recharts (Admin Charts)
- **Backend & Services:**
  - Firebase Firestore (Database)
  - Firebase Authentication (implied structure)
  - Firebase Hosting
- **State Management:** React Context API (`AuthContext`, `CartContext`)

## 4. Key Features & Requirements

### 4.1. Authentication & Roles
- **User Roles:**
  - **Customer:** Default role for new users.
  - **Admin:** Privileged role with access to the Admin Panel. (Whitelisted emails).
- **Functionality:**
  - Login/Logout.
  - Profile management (Name, Photo).
  - Persisted session.

### 4.2. Customer Features
- **Product Browsing:**
  - View products by category (Fish, Chicken, Marinated).
  - **Search & Filter:** Search by name/description, filter by price range, sort by price (Low-High, High-Low).
  - View product details (Image, Description, Price, Unit).
- **Shopping Cart:**
  - Add/Remove items.
  - update quantities.
  - Cart persistence (tied to user account in Firestore).
  - Real-time total calculation.
- **Checkout & Orders:**
  - Place orders with shipping address.
  - Save/Update shipping address (Street, City, Zip, Phone).
  - **Location:** Option to save Google Maps location URL, Lat/Lng.
- **Order History:**
  - View list of past orders.
  - View order status (Pending, Confirmed, etc.).
  - **Order Chat:** Real-time chat with Admin for specific orders.
  - **Notifications:** Browser notifications for new chat messages.

### 4.3. Admin Features
- **Dashboard:**
  - Overview of sales/orders (likely involves charts).
- **Product Management:**
  - Add new products.
  - Edit existing products.

  - Delete products.
  - **Stock Management:** Manage stock status (`IN_STOCK`, `LOW_STOCK`, `OUT_OF_STOCK`).
- **Order Management:**
  - View all orders.
  - Filter orders by status.
  - Update order status (Pending -> Confirmed -> ... -> Delivered).
  - **Inline Updates:** Quick status updates from the list view.
  - **Admin Notes:** Add internal/customer-facing notes to orders.
  - **Order Chat:** Chat with customers directly from the order details.
  - **Automations:**
    -   Auto-close chat on Delivery/Cancellation.
    -   Auto-send "Delivered" message.
    -   Auto-update Admin Note on Delivery.
- **User Management:**
  - View registered users.
  - Manage user roles (promote to Admin).

## 5. Data Model (Firestore)

### 5.1. Users (`users` collection)
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique User ID |
| `name` | string | Display Name |
| `email` | string | User Email |
| `role` | enum | `CUSTOMER` or `ADMIN` |
| `address` | object | Saved shipping address |
| `photoUrl` | string | Avatar URL |

### 5.2. Products (`products` collection)
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique Product ID |
| `name` | string | Product Name |
| `description` | string | Product Details |
| `price` | number | Cost per unit |
| `category` | enum | `FISH`, `CHICKEN`, `MARINATED` |
| `imageUrl` | string | Product Image URL |
| `isAvailable` | boolean | Availability status |
| `unit` | string | e.g., "1kg", "500g" |

### 5.3. Orders (`orders` collection)
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique Order ID |
| `userId` | string | ID of the buyer |
| `items` | array | List of `CartItem` (Product + Qty) |
| `totalAmount` | number | Total cost |
| `status` | enum | `PENDING`, `CONFIRMED`, `PREPARING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED` |
| `shippingAddress` | object | Address snapshot at checkout |
| `createdAt` | number | Timestamp |
| `adminNote` | string | Note from admin (visible to user) |
| `lastMessage` | object | Snapshot of last chat message |
| `unreadCountAdmin` | number | Unread messages for Admin |
| `unreadCountCustomer` | number | Unread messages for Customer |

### 5.4. Carts (`carts` collection)
- **Doc ID:** `userId`
- **Fields:** `items` (Array of Product + Quantity).

### 5.5. Admins (`admins` collection)
- **Doc ID:** Sanitized Email
- **Fields:** `email` (Used for whitelisting access).

### 5.6. Messages (`orders/{orderId}/messages` subcollection)
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique Message ID |
| `text` | string | Message content |
| `senderId` | string | User ID of sender |
| `role` | enum | `CUSTOMER` or `ADMIN` |
| `timestamp` | number | Time sent |

## 6. Security Rules (Implied)
- **Products:** Readable by everyone. Writable only by Admins.
- **Orders:** Readable by owner (User) and Admins. Writable by User (Create) and Admin (Update).
- **Users:** Readable/Writable by owner.
- **Carts:** Readable/Writable by owner.

## 7. UI/UX Guidelines
- **Mobile First:** Design optimized for mobile devices (bottom nav, responsive lists).
- **Design System:** Clean, fresh look appropriate for food retail (Tailwind configuration).
