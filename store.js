// store.js - Manejo del Estado Global (Simulación de Base de Datos con LocalStorage)

const DEFAULT_PRODUCTS = [
    {
        id: 'p1',
        name: 'Zinger Burger',
        price: 15900, // Precios en COP (Pesos Colombianos)
        image: 'assets/burger.png',
        description: 'Pechuga de pollo extra crujiente, mayonesa premium y lechuga fresca en pan tostado.',
        stock: 50
    },
    {
        id: 'p2',
        name: 'Mega Cubo Familiar',
        price: 65900,
        image: 'assets/hero.png',
        description: '14 piezas de nuestra receta secreta, para compartir en familia. Crujiente garantizado.',
        stock: 20
    },
    {
        id: 'p3',
        name: 'Papas Doradas KFC',
        price: 8900,
        image: 'assets/sides.png',
        description: 'Porción generosa de papas fritas doradas y sazonadas a la perfección.',
        stock: 100
    }
];

const USERS = {
    'admin': { username: 'admin', password: '123', role: 'admin' },
    'usuario': { username: 'usuario', password: '123', role: 'user' }
};

class Store {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('kfc_products')) {
            localStorage.setItem('kfc_products', JSON.stringify(DEFAULT_PRODUCTS));
        }
        if (!localStorage.getItem('kfc_cart')) {
            localStorage.setItem('kfc_cart', JSON.stringify([]));
        }
    }

    // --- PRODUCTOS ---
    getProducts() {
        return JSON.parse(localStorage.getItem('kfc_products'));
    }

    saveProducts(products) {
        localStorage.setItem('kfc_products', JSON.stringify(products));
    }

    updateStock(id, newStock) {
        let products = this.getProducts();
        let product = products.find(p => p.id === id);
        if (product) {
            product.stock = parseInt(newStock);
            this.saveProducts(products);
        }
    }
    
    updatePrice(id, newPrice) {
        let products = this.getProducts();
        let product = products.find(p => p.id === id);
        if (product) {
            product.price = parseInt(newPrice);
            this.saveProducts(products);
        }
    }

    // --- AUTENTICACIÓN ---
    login(username, password) {
        const user = USERS[username];
        if (user && user.password === password) {
            localStorage.setItem('kfc_current_user', JSON.stringify({ username: user.username, role: user.role }));
            return user.role;
        }
        return null; // Login fallido
    }

    logout() {
        localStorage.removeItem('kfc_current_user');
        localStorage.removeItem('kfc_cart'); // Limpiar carrito al salir
    }

    getCurrentUser() {
        const user = localStorage.getItem('kfc_current_user');
        return user ? JSON.parse(user) : null;
    }

    // --- CARRITO ---
    getCart() {
        return JSON.parse(localStorage.getItem('kfc_cart'));
    }

    addToCart(productId) {
        let cart = this.getCart();
        let products = this.getProducts();
        let product = products.find(p => p.id === productId);
        
        if (!product || product.stock <= 0) {
            return { success: false, message: 'Producto agotado' };
        }

        let cartItem = cart.find(item => item.id === productId);
        if (cartItem) {
            if (cartItem.quantity >= product.stock) {
                return { success: false, message: 'No hay más stock disponible' };
            }
            cartItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        localStorage.setItem('kfc_cart', JSON.stringify(cart));
        return { success: true, message: 'Agregado al carrito' };
    }

    removeFromCart(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => item.id !== productId);
        localStorage.setItem('kfc_cart', JSON.stringify(cart));
    }

    clearCart() {
        localStorage.setItem('kfc_cart', JSON.stringify([]));
    }
    
    // Procesa el pago: reduce el stock real de los productos basados en el carrito
    processCheckout() {
        let cart = this.getCart();
        let products = this.getProducts();
        
        cart.forEach(cartItem => {
            let p = products.find(prod => prod.id === cartItem.id);
            if (p) {
                p.stock = Math.max(0, p.stock - cartItem.quantity);
            }
        });
        
        this.saveProducts(products);
        this.clearCart();
    }
}

const AppStore = new Store();
