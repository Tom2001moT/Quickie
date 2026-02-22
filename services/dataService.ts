import { Product, User, Order, ProductCategory, OrderStatus, UserRole, ProductStatus, ChatMessage } from '../types';
import { firestore } from './firebase';
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot, addDoc
} from 'firebase/firestore';

// Initial Dummy Data to populate the app if empty
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Atlantic Salmon Fillet',
    description: 'Fresh, skin-on Atlantic salmon. Rich in Omega-3.',
    price: 18.99,
    category: ProductCategory.FISH,
    imageUrl: 'https://picsum.photos/400/300?random=1',
    isAvailable: true,
    unit: '1 kg'
  },
  {
    id: 'p2',
    name: 'Organic Chicken Breast',
    description: 'Antibiotic-free, boneless skinless chicken breast.',
    price: 9.50,
    category: ProductCategory.CHICKEN,
    imageUrl: 'https://picsum.photos/400/300?random=2',
    isAvailable: true,
    unit: '1 kg'
  },
  {
    id: 'p3',
    name: 'Spicy Marinated Wings',
    description: 'Ready to cook spicy wings with secret sauce.',
    price: 12.00,
    category: ProductCategory.MARINATED,
    imageUrl: 'https://picsum.photos/400/300?random=3',
    isAvailable: true,
    unit: '12 pcs'
  },
  {
    id: 'p4',
    name: 'Tiger Prawns',
    description: 'Large, juicy tiger prawns directly from the sea.',
    price: 22.00,
    category: ProductCategory.FISH,
    imageUrl: 'https://picsum.photos/400/300?random=4',
    isAvailable: true,
    unit: '1 kg'
  },
  {
    id: 'p5',
    name: 'Whole Chicken',
    description: 'Farm fresh whole chicken, perfect for roasting.',
    price: 7.00,
    category: ProductCategory.CHICKEN,
    imageUrl: 'https://picsum.photos/400/300?random=5',
    isAvailable: true,
    unit: '1.2 kg'
  }
];

// --- Service Implementation ---

const STORAGE_KEYS = {
  CURRENT_USER: 'ftc_current_user'
};

// Default admin email (seeded on first run)
const DEFAULT_ADMIN_EMAIL = 'tomfrancis55st2001@gmail.com';

// Helper: Sanitize email for use as Firestore doc ID
const emailToKey = (email: string) => email.replace(/\./g, '_');

export const DataService = {
  // --- Admins ---
  async getAdmins(): Promise<string[]> {
    try {
      const adminsRef = collection(firestore, 'admins');
      const snapshot = await getDocs(adminsRef);
      if (!snapshot.empty) {
        return snapshot.docs.map(d => d.data().email);
      } else {
        // Seed default admin on first access
        await DataService.addAdmin(DEFAULT_ADMIN_EMAIL);
        return [DEFAULT_ADMIN_EMAIL];
      }
    } catch (e) {
      console.warn("Could not fetch admins from Firestore:", e);
      return [DEFAULT_ADMIN_EMAIL];
    }
  },

  async addAdmin(email: string): Promise<void> {
    const key = emailToKey(email);
    await setDoc(doc(firestore, 'admins', key), { email });
  },

  async removeAdmin(email: string): Promise<void> {
    const key = emailToKey(email);
    await deleteDoc(doc(firestore, 'admins', key));
  },

  async getUsers(): Promise<User[]> {
    try {
      const usersRef = collection(firestore, 'users');
      const snapshot = await getDocs(usersRef);
      return snapshot.docs.map(d => d.data() as User);
    } catch (e) {
      console.warn("Could not fetch users:", e);
    }
    return [];
  },

  async getUserById(id: string): Promise<User | null> {
    try {
      const docRef = doc(firestore, 'users', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as User;
      }
    } catch (e) {
      console.warn(`Could not fetch user ${id}:`, e);
    }
    return null;
  },

  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    try {
      await updateDoc(doc(firestore, 'users', userId), { role });
    } catch (e) {
      console.error(`Error updating role for user ${userId} to ${role}:`, e);
      throw e;
    }
  },

  // --- Products ---
  async getProducts(): Promise<Product[]> {
    try {
      const productsRef = collection(firestore, 'products');
      const snapshot = await getDocs(productsRef);
      if (!snapshot.empty) {
        return snapshot.docs.map(d => d.data() as Product);
      } else {
        return [];
      }
    } catch (error) {
      console.error("Error getting products", error);
      return [];
    }
  },

  async saveProduct(product: Product): Promise<void> {
    await setDoc(doc(firestore, 'products', product.id), product);
  },

  async deleteProduct(id: string): Promise<void> {
    await deleteDoc(doc(firestore, 'products', id));
  },

  async updateProductStatus(id: string, status: ProductStatus): Promise<void> {
    await updateDoc(doc(firestore, 'products', id), { status });
  },



  // --- Users ---
  async login(uid: string, email: string, role: UserRole, displayName?: string, photoURL?: string): Promise<User> {
    // 0. Enforce Admin Whitelist
    if (role === UserRole.ADMIN) {
      const admins = await DataService.getAdmins();
      if (!admins.includes(email)) {
        throw new Error(`Access Denied: ${email} is not authorized to access the Admin panel.`);
      }
    }

    let userDoc = null;
    try {
      userDoc = await getDoc(doc(firestore, 'users', uid));
    } catch (e) {
      console.warn("Firestore permission denied or network error.", e);
    }

    let user: User | null = null;

    if (!userDoc || !userDoc.exists()) {
      // Create new user
      user = {
        id: uid,
        email,
        name: displayName || email.split('@')[0],
        role,
        photoUrl: photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
      };

      try {
        await setDoc(doc(firestore, 'users', uid), user);
      } catch (e) {
        console.warn("Could not save new user to Firestore. proceeding locally.", e);
      }
    } else {
      user = userDoc.data() as User;
      // Update role if changed
      let needsUpdate = false;
      if (user.role !== role) {
        user.role = role;
        needsUpdate = true;
      }

      // Update profile info if improved
      if (displayName && user.name === user.email.split('@')[0]) {
        user.name = displayName;
        needsUpdate = true;
      }
      if (photoURL && user.photoUrl && user.photoUrl.includes('dicebear')) {
        user.photoUrl = photoURL;
        needsUpdate = true;
      }

      if (needsUpdate) {
        try {
          await updateDoc(doc(firestore, 'users', uid), user as any);
        } catch (e) {
          console.warn("Could not update user on Firestore.", e);
        }
      }
    }

    // Persist session locally
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  getCurrentUser(): User | null {
    const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return u ? JSON.parse(u) : null;
  },

  async updateUserProfile(user: User): Promise<void> {
    // Sanitize: Remove undefined values
    const sanitizedUser = JSON.parse(JSON.stringify(user));
    await updateDoc(doc(firestore, 'users', user.id), sanitizedUser);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(sanitizedUser));
  },

  // --- Orders ---
  async createOrder(order: Order): Promise<void> {
    // Sanitize: Remove undefined values (Firestore rejects them)
    const sanitizedOrder = JSON.parse(JSON.stringify(order));
    await setDoc(doc(firestore, 'orders', order.id), sanitizedOrder);
  },

  async getOrders(): Promise<Order[]> {
    try {
      const ordersRef = collection(firestore, 'orders');
      const snapshot = await getDocs(ordersRef);
      return snapshot.docs.map(d => d.data() as Order);
    } catch (e) {
      console.error("Error getting orders:", e);
    }
    return [];
  },

  async getOrdersByUser(userId: string): Promise<Order[]> {
    try {
      const q = query(
        collection(firestore, 'orders'),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => d.data() as Order).sort((a, b) => b.createdAt - a.createdAt);
    } catch (e) {
      console.warn("Could not fetch orders by user:", e);
      return [];
    }
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    await updateDoc(doc(firestore, 'orders', orderId), { status });
  },

  async updateOrderNote(orderId: string, note: string): Promise<void> {
    await updateDoc(doc(firestore, 'orders', orderId), { adminNote: note });
  },

  // --- Cart (per user) ---
  async saveCart(userId: string, items: any[]): Promise<void> {
    try {
      await setDoc(doc(firestore, 'carts', userId), { items });
    } catch (e) {
      console.warn("Could not save cart to Firestore:", e);
    }
  },

  async getCart(userId: string): Promise<any[]> {
    try {
      const cartDoc = await getDoc(doc(firestore, 'carts', userId));
      if (cartDoc.exists()) {
        return cartDoc.data().items || [];
      }
    } catch (e) {
      console.warn("Could not load cart from Firestore:", e);
    }
    return [];
  },

  // --- Chat ---
  subscribeToMessages(orderId: string, callback: (messages: ChatMessage[]) => void): () => void {
    const q = query(
      collection(firestore, 'orders', orderId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      callback(messages);
    });
  },

  async sendMessage(orderId: string, message: Omit<ChatMessage, 'id'>): Promise<void> {
    const msgRef = await addDoc(collection(firestore, 'orders', orderId, 'messages'), message);
    const newMessage = { id: msgRef.id, ...message } as ChatMessage;

    // Update order with last message and increment unread count
    const orderRef = doc(firestore, 'orders', orderId);
    const orderDoc = await getDoc(orderRef);

    if (orderDoc.exists()) {
      const orderData = orderDoc.data();
      const updates: any = { lastMessage: newMessage };

      if (message.role === 'CUSTOMER') {
        updates.unreadCountAdmin = (orderData.unreadCountAdmin || 0) + 1;
      } else {
        updates.unreadCountCustomer = (orderData.unreadCountCustomer || 0) + 1;
      }

      await updateDoc(orderRef, updates);
    }
  },

  async markMessagesAsRead(orderId: string, role: 'CUSTOMER' | 'ADMIN'): Promise<void> {
    const orderRef = doc(firestore, 'orders', orderId);
    const updates: any = {};
    if (role === 'CUSTOMER') {
      updates.unreadCountCustomer = 0;
    } else {
      updates.unreadCountAdmin = 0;
    }
    await updateDoc(orderRef, updates);
  }
};