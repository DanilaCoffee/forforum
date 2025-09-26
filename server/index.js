import express from 'express'
import moment from 'moment'
import cors from 'cors'
import mysql from 'mysql'
import bodyParser from 'body-parser'
import fs from 'fs'

const PORT = 5000

const app = express()

app.use(bodyParser.json())

app.use(bodyParser.urlencoded({ extended: true }))

app.use(express.json())

app.use(cors())

const connection = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'forforum'
})

connection.connect((error) => {
	if (error) {
		console.log(error)
	} else {
		console.log('connection ok')
	}
})

connection.query('SELECT * FROM topics', function(error, results, fields) {
	if (error) {
		console.log(error)
	} else {
		res.send(results)
	}
})

app.get('/topics', (req, res) => {
	connection.query('SELECT * FROM topics', function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.get('/userscount', (req, res) => {
	connection.query('SELECT COUNT(*) FROM users', function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.get('/allmessages', (req, res) => {
	connection.query('SELECT * FROM messages', function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.post('/messages', (req, res) => {
	connection.query('SELECT * FROM messages WHERE topic_id = ' + req.body.id, function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.post('/newtopic', (req, res) => {
	try {
		connection.query('INSERT INTO topics (name, messages, isPopular) values("' + req.body.name + '", "0", "0")')
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/newmessage', (req, res) => {
	try {
		connection.query('INSERT INTO messages (topic_id, user_name, message, time) values("' + req.body.topic_id + '", "' + req.body.user_name + '", "' + req.body.message + '", "' + moment().format('HH:mm:ss') + '")')
		connection.query('UPDATE topics SET messages = messages + 1 WHERE id = ' + req.body.topic_id)
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/deletetopic', (req, res) => {
	try {
		connection.query('DELETE FROM topics WHERE id = ' + req.body.id)
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/setpopular', (req, res) => {
	try {
		connection.query('UPDATE topics SET isPopular = CASE WHEN isPopular = 1 THEN 0 WHEN isPopular = 0 THEN 1 ELSE isPopular END WHERE id = ' + req.body.id)
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/login', (req, res) => {
	connection.query('SELECT * FROM users WHERE nickname = "' + req.body.login + '" AND password = "' + req.body.password + '"' , function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.post('/logincheck', (req, res) => {
	connection.query('SELECT nickname FROM users WHERE nickname = "' + req.body.login + '"' , function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
    		res.send(results)
		}
	})
})

app.post('/register', (req, res) => {
	try {
		connection.query('INSERT INTO users (nickname, admin, age, description, password) values("' + req.body.login + '", "0", "18", "","' + req.body.password + '")')
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/userdataupdate', (req, res) => {
	try {
		connection.query('UPDATE users SET age = ' + req.body.age + ', description = "' + req.body.desc + '" WHERE id = ' + req.body.id)
		res.send('0')
	} catch(er) {
		console.log(er)
	}
})

app.post('/export', (req, res) => {
	connection.query('SELECT * FROM messages WHERE topic_id = ' + req.body.id , function(error, results, fields) {
		if (error) {
			console.log(error)
		} else {
			fs.writeFileSync('export.txt', JSON.stringify(results).replace(/,/g, ',\n').replace(/{/g, ',\n\n{'))
    		res.send(0)
		}
	})
})

app.listen(PORT, () => {
    console.log('server is working')
})