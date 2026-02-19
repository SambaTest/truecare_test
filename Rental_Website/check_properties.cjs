const mysql = require('mysql2/promise');

async function checkProperties() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'Sambasiv@1',
            database: 'hyd_house'
        });

        console.log('Connected to database.');

        const [rows] = await connection.execute('SELECT * FROM properties');
        console.log('Properties found:', rows);

        await connection.end();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkProperties();
