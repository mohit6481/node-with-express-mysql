const Product = require('../models/product');

exports.getAddProduct = (req, res, next) => {
    res.render('admin/edit-product', {
        pageTitle: 'Add Product',
        path: '/admin/add-product',
        editing: false,
    });
};

exports.postAddProduct = (req, res, next) => {
    const title = req.body.title;
    const imageUrl = req.body.imageUrl;
    const price = req.body.price;
    const description = req.body.description;
    req.user.createProduct({
        title, price, imageUrl, description
    }).then(result => {
        console.log('Product Created')
        res.redirect('/');
    }).catch(err => console.log(err));

    // // or we can access user from req and add in the creata object
    // Product.create({
    //     title, price, imageUrl, description, user: req.user.id
    // }).then(result => {
    //     console.log('Product Created')
    //     res.redirect('/');
    // }).catch(err => console.log(err));

    // // For direct mySql connection
    // const product = new Product(null, title, imageUrl, description, price);
    // product.save()
    //     .then(() => {
    //         res.redirect('/');
    //     })
    //     .catch(err => console.log(err));
};

exports.getEditProduct = (req, res, next) => {
    const editMode = req.query.edit;
    if (!editMode) {
        return res.redirect('/');
    }
    const prodId = req.params.productId;
    req.user.getProducts({ where: { id: prodId } }) // returns Array
        // Product.findByPk(prodId)  //without association
        .then(products => {
            const product = products[0]
            if (!product) {
                return res.redirect('/');
            }

            res.render('admin/edit-product', {
                pageTitle: 'Edit Product',
                path: '/admin/edit-product',
                editing: editMode,
                product: product,
            });
        }).catch(err => console.log(err))

    // non Sequilize
    // Product.findById(prodId, product => {
    //     if(!product) {
    //         return res.redirect('/');
    //     }

    //     res.render('admin/edit-product', {
    //         pageTitle: 'Edit Product',
    //         path: '/admin/edit-product',
    //         editing: editMode,
    //         product: product,
    //     });
    // })
};

exports.postEditProduct = (req, res, next) => {
    const prodId = req.body.productId;
    const title = req.body.title;
    const imageUrl = req.body.imageUrl;
    const price = req.body.price;
    const description = req.body.description;

    Product.findByPk(prodId)
        .then(product => {
            product.title = title;
            product.imageUrl = imageUrl;
            product.price = price;
            product.description = description;
            return product.save();
        }).then(result => {
            console.log('updated product');
            res.redirect('/admin/products');
        }).catch(err => console.log(err))


    // //non sequilize
    // const product = new Product(prodId, title, imageUrl, description, price);
    // product.save();
    // res.redirect('/admin/products');
}


exports.getProducts = (req, res, next) => {
    req.user.getProducts()
        // Product.findAll()
        .then(products => {
            res.render('admin/products', {
                prods: products,
                pageTitle: 'Admin Products',
                path: '/admin/products'
            });
        }).catch(err => console.log(err))


    // // non Sequelize way
    // Product.fetchAll(products => {
    //     res.render('admin/products', {
    //         prods: products,
    //         pageTitle: 'Admin Products',
    //         path: '/admin/products'
    //     });
    // });
};

exports.postDeleteProduct = (req, res, next) => {
    const prodId = req.body.productId;
    Product.findByPk(prodId).then(product => {
        return product.destroy();
    }).then(result => {
        res.redirect('/admin/products');
    }).catch(err => {
        console.log(err)
    })

    // // non sequelize
    // Product.delete(prodId, () => {
    //     res.redirect('/admin/products');
    // })
}
