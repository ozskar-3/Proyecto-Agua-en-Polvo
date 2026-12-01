import { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { todosLosProductos } from '../data/productos';

export const CartContext = createContext();

const stockInicial = () => Object.fromEntries(todosLosProductos.map(prod => [prod.id, prod.stock]));

const leerStock = () => {
    try {
        const guardado = JSON.parse(localStorage.getItem('stock'));
        // Agrega productos nuevos del catálogo que aún no estén guardados
        return { ...stockInicial(), ...(guardado || {}) };
    } catch {
        return stockInicial();
    }
};

const leerCarrito = () => {
    try {
        const guardado = JSON.parse(localStorage.getItem('carrito')) || [];
        // Carritos antiguos pueden traer productos sin id: se asocian al catálogo por nombre
        return guardado.map(item => {
            if (item.id !== undefined) return item;
            const prod = todosLosProductos.find(p => p.nombre === item.nombre);
            return prod ? { ...item, id: prod.id } : item;
        });
    } catch {
        return [];
    }
};

export const CartProvider = ({ children }) => {
    const { usuario } = useContext(AuthContext);
    const [carrito, setCarrito] = useState(leerCarrito);
    const [stock, setStock] = useState(leerStock);
    const [descuentoCupon, setDescuento] = useState(0); // 0 = sin descuento, 0.2 = 20%
    // El descuento es solo para usuarios registrados: sin sesión no se aplica
    const descuento = usuario ? descuentoCupon : 0;

    useEffect(() => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, [carrito]);

    useEffect(() => {
        localStorage.setItem('stock', JSON.stringify(stock));
    }, [stock]);

    const mismoProducto = (a, b) => (a.id !== undefined && b.id !== undefined ? a.id === b.id : a.nombre === b.nombre);

    const cantidadEnCarrito = (id) => carrito.find(item => item.id === id)?.cantidad || 0;

    // Stock que aún se puede añadir (stock vigente menos lo que ya está en el carrito).
    // Productos fuera del catálogo no tienen control de stock.
    const stockDisponible = (id) => {
        if (stock[id] === undefined) return Infinity;
        return Math.max(0, stock[id] - cantidadEnCarrito(id));
    };

    const agregarAlCarrito = (producto) => {
        if (stockDisponible(producto.id) <= 0) {
            if (typeof window !== 'undefined' && window.alert) {
                alert(`"${producto.nombre}" no tiene stock disponible.`);
            }
            return false;
        }

        setCarrito(prev => {
            const existente = prev.find(p => mismoProducto(p, producto));
            if (existente) {
                return prev.map(p => mismoProducto(p, producto) ? { ...p, cantidad: p.cantidad + 1 } : p);
            }
            return [...prev, { ...producto, cantidad: 1 }];
        });
    };

    const eliminarDelCarrito = (identificador) => {
        setCarrito(prev => {
            // Permite eliminar usando tanto el índice (número) como el nombre/ID (string)
            const index = typeof identificador === 'number'
                ? identificador
                : prev.findIndex(item => item.nombre === identificador || item.id === identificador);

            // Si el elemento no existe en el carrito, no hace nada
            if (index === -1 || !prev[index]) return prev;

            const nuevoCarrito = [...prev];
            if (nuevoCarrito[index].cantidad > 1) {
                nuevoCarrito[index] = {
                    ...nuevoCarrito[index],
                    cantidad: nuevoCarrito[index].cantidad - 1
                };
            } else {
                nuevoCarrito.splice(index, 1);
            }
            return nuevoCarrito;
        });
    };

    const subtotal = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    const totalPagar = subtotal - (subtotal * descuento);

    const limpiarCarrito = () => {
        setCarrito([]);
        setDescuento(0);
        localStorage.removeItem('carrito');
        localStorage.removeItem('totalFinalPagar');
    };

    // Al confirmar el pago se descuenta el stock de lo comprado y se vacía el carrito
    const confirmarCompra = () => {
        setStock(prev => {
            const nuevo = { ...prev };
            carrito.forEach(item => {
                if (nuevo[item.id] !== undefined) {
                    nuevo[item.id] = Math.max(0, nuevo[item.id] - item.cantidad);
                }
            });
            return nuevo;
        });
        limpiarCarrito();
    };

    return (
        <CartContext.Provider value={{
            carrito,
            agregarAlCarrito,
            eliminarDelCarrito,
            subtotal,
            totalPagar,
            descuento,
            setDescuento,
            limpiarCarrito,
            stock,
            stockDisponible,
            confirmarCompra
        }}>
            {children}
        </CartContext.Provider>
    );
};
