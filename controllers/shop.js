const Product = require('../models/product');

exports.getProducts = (req, res, next) => {
    Product.findAll().then(products => {
        res.render('shop/product-list', {
            prods: products,
            pageTitle: 'Products',
            path: '/products'
        });
    }).catch(err => console.log(err))
    // Product.fetchAll()
    //     .then(([rows, fieldData]) => {
    //         res.render('shop/product-list', {
    //         prods: rows,
    //         pageTitle: 'All Products',
    //         path: '/products'
    //     });
    //     })
    //     .catch(err => console.log(err));
};

exports.getProduct = (req, res, next) => {
    const prodId = req.params.productId;
    // Product.findAll({where: {id: prodId}}).then().catch()  // using where syntax. Note: finfAll alwatys returns an array
    Product.findByPk(prodId) //findById alternative for Sequelize
        .then((product) => {
            console.log('>>>', product)
            res.render('shop/product-detail', {
                product: product,
                pageTitle: product.title,
                path: '/products'
            })
        })
        .catch(err => console.log(err))
}

exports.getIndex = (req, res, next) => {
    Product.findAll().then(products => {
        res.render('shop/index', {
            prods: products,
            pageTitle: 'Shop',
            path: '/'
        });
    }).catch(err => console.log(err))
    // Product.fetchAll()
    //     .then(([rows, fieldData]) => {
    //         res.render('shop/index', {
    //             prods: rows,
    //             pageTitle: 'Shop',
    //             path: '/'
    //         });
    //     })
    //     .catch(err => console.log(err));
};

exports.getCart = (req, res, next) => {
    req.user.getCart().then(cart => {
        // console.log(cart)
        return cart.getProducts().then(products => {
            res.render('shop/cart', {
                path: '/cart',
                pageTitle: 'Your Cart',
                products: products,
            });
        }).catch(err => console.log(err))
    }).catch(err => console.log(err))

    // //non-sequelize
    // Cart.getCart(cart => {
    //     Product.fetchAll(products => {
    //         const cartProducts = [];
    //         for(const product of products) {
    //             const cartProductData = cart.products.find(prod => prod.id === product.id);
    //             if(cartProductData) {
    //                 cartProducts.push({
    //                     productData: product,
    //                     qty: cartProductData.qty,
    //                 });
    //             }
    //         }
    //         res.render('shop/cart', {
    //             path: '/cart',
    //             pageTitle: 'Your Cart',
    //             products: cartProducts,
    //         });
    //     });
    // });
};

exports.postCart = (req, res, next) => {
    const prodId = req.body.productId;
    let fetchedCart;
    let newQuantity = 1;
    req.user.getCart().then(cart => {
        fetchedCart = cart;
        return cart.getProducts({ where: { id: prodId } });
    }).then(products => {
        let product
        if (products.length > 0) {
            product = products[0];
        }
        if (product) {
            const oldQuantity = product.cartItem.quantity;
            newQuantity = oldQuantity + 1;
            return product;
        }
        return Product.findByPk(prodId)
    }).then(product => {
        return fetchedCart.addProduct(product, { through: { quantity: newQuantity } })
            .catch(err => console.log(err))
    }).then(() => {
        res.redirect('/cart');
    }).catch(err => console.log(err))

    // non sequelize
    // Product.findById(prodId, (prod) => {
    //     Cart.addProduct(prodId, prod.price);
    // })
    // res.redirect('/cart');
};

exports.postCartDeleteProduct = (req, res, next) => {
    const prodId = req.body.productId;
    req.user.getCart().then(cart => {
        return cart.getProducts({where: {id: prodId}})
    }).then(products => {
        const product = products[0];
        return product.cartItem.destroy();
    }).then(result => {
        // console.log(result)
        res.redirect('/cart');
    }).catch(err=> console.log(err))

    // non sequelize
    // Product.findById(prodId, (product) => {
    //     Cart.deleteProduct(prodId, product.price);
    //     res.redirect('/');
    // })
}

exports.postOrder = (req, res, next) => {
    let fetchedCart;
    req.user.getCart().then(cart => {
        fetchedCart = cart;
        return cart.getProducts();
    }).then(products => {
        return req.user.createOrder().then(order => {
            return order.addProducts(products.map(prod => {
                prod.orderItem = {quantity: prod.cartItem.quantity};
                return prod;
            }));
        }).catch(err => console.log(err));
    }).then(result => {
        // console.log(result);
        return fetchedCart.setProducts(null);
    }).then(result => {
        res.redirect('/orders');
    }).catch(err => console.log(err));
}

exports.getOrders = (req, res, next) => {
    req.user.getOrders({include: ['products']}).then(orders => {
        res.render('shop/orders', {
            path: '/orders',
            pageTitle: 'Your Orders',
            orders: orders
        });
    }).catch(err => console.log(err))
};
