import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => {
        const storedCart = localStorage.getItem("cart");
        return storedCart ? JSON.parse(storedCart) : [];
    });
    const [isOpen, setIsOpen] = useState(false);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product) => {
        const existing = cart.find((i) => i.id === product.id);
        const inCart = existing?.qty ?? 0;

        if (product.stock <= 0) {
            toast.info(`${product.name} is out of stock.`, { toastId: `stock-${product.id}` });
            return;
        }

        if (inCart >= product.stock) {
            toast.info(`Only ${product.stock} ${product.name} in stock: they're all in your cart.`, { toastId: `stock-${product.id}` });
            return;
        }

        setCart((prev) =>
            existing
                ? prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1, stock: product.stock } : i))
                : [...prev, { ...product, qty: 1 }]
        );

        toast.success(
            existing ? `${product.name} (${inCart + 1} in cart)` : `${product.name} added to cart`,
            { autoClose: 1800, toastId: `added-${product.id}-${inCart + 1}`, onClick: () => setIsOpen(true) }
        );
    };

    const removeFromCart = (id) => {
        setCart((prev) => prev.filter((i) => i.id !== id));
    };

    const updateQty = (item, qty) => {
        if (qty <= 0) {
            setCart((prev) => prev.filter((i) => i.id !== item.id));
            return;
        }

        setCart((prev) =>
            prev.map((i) =>
                i.id === item.id && item.stock >= qty ? { ...i, qty } : i
            )
        );
    };

    const clearCart = () => {
        setCart([]);
        localStorage.removeItem("cart");
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQty,
                clearCart,
                isOpen,
                setIsOpen,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);