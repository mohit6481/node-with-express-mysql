const Sequelize = require('sequelize');

const sequelize = new Sequelize('node-complete', 'root', 'Mohit@6481', {
    dialect: 'mysql',
    host: 'localhost',
});

module.exports = sequelize;


// // To connect with mySQL directly
// const mysql = require('mysql2');

// const pool = mysql.createPool({
//     host: 'localhost',
//     user: 'root',
//     database: 'node-complete',
//     password: 'Mohit@6481',
// });

// module.exports = pool.promise();