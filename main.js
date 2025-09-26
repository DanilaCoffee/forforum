let user = {}
let popularTopics = []
let topics = []
let topicMessages = []
let allMessages = []
let usersCount = 0
let currentTopic = {
	id: null,
	name: null
}

let topicRender = (id, name) => {
	currentTopic.id = id
	currentTopic.name = name
	document.getElementsByClassName('topics-header')[0].innerHTML = name + '<hr>'
	let block = document.getElementsByClassName('topics-wrapper')[0]
	block.innerHTML = ''
	topicMessages = []
	fetch("http://localhost:5000/messages",
	{
		method: "POST",
		headers: {
		    "Content-Type": "application/json",
		},
		body: JSON.stringify({id: id}),
	})
	.then(res => res.json())
	.then((res) => {
		for (let i = 0; i < res.length; i++) {
			topicMessages.push(res[i])
		}
		for (let i = 0; i < topicMessages.length; i++) {
			block.innerHTML += '<div class="message">' +
									'<div class="message-img"><img src="img/user.png" alt=""></div>' +
									'<div class="message-content">' +
										'<div class="user-name">' + topicMessages[i].user_name + '</div>' +
										'<div class="user-message-wrapper">' +
											'<div class="user-message">' + topicMessages[i].message + '</div>' +
											'<div class="message-time">' + topicMessages[i].time.slice(0, 5) + '</div>' +
										'</div>' +
									'</div>' +
								'</div>'
		}
		document.getElementsByClassName('new-topic-header')[0].innerHTML = 'Новое сообщение'
		document.getElementsByClassName('new-topic-btn')[0].style.display = 'none'
		document.getElementsByClassName('new-message-btn')[0].style.display = 'inline'
		document.getElementsByClassName('export-btn')[0].style.display = 'inline'
	})
}

let linksReload = () => {
	let topicBlocks = document.getElementsByClassName('topic')
	for (let i = 0; i < topicBlocks.length; i++) {
		topicBlocks[i].addEventListener('click', (e) => {
			let id = e.target.id.split('')
			let l = id.shift()
			id = +id.join('')
			if (l == 't') {
				let name = ''
				for (let j = 0; j < topics.length; j++) {
					if (topics[j].id == id) {
						name = topics[j].name
					}
				}
				topicRender(id, name)
			} else if (l == 'x') {
				fetch("http://localhost:5000/deletetopic",
				{
					method: "POST",
					headers: {
					    "Content-Type": "application/json",
					},
					body: JSON.stringify({id: id}),
				})
				.then(res => res.json())
				.then((res) => {
					topicsRender()
				})
			} else if (l == 's') {
				fetch("http://localhost:5000/setpopular",
				{
					method: "POST",
					headers: {
					    "Content-Type": "application/json",
					},
					body: JSON.stringify({id: id}),
				})
				.then(res => res.json())
				.then((res) => {
					topicsRender()
				})
			}
		})
	}
}

let topicsRender = () => {
	fetch('http://localhost:5000/topics').then(res => res.json()).then((res) => {
		topics = []
		popularTopics = []
		for (let i = 0; i < res.length; i++) {
			topics.push(res[i])
			if (res[i].isPopular == 1) {
				popularTopics.push(res[i])
			}
		}
		document.getElementsByClassName('topics-header')[0].innerHTML = 'Все темы <hr>'
		let block = document.getElementsByClassName('popular-topics-wrapper')[0]
		block.innerHTML = ''
		for(let i = 0; i < popularTopics.length; i++) {
			block.innerHTML += '<div class="topic short" id="t' + popularTopics[i].id + '">' +
									'<div class="topic-img" id="t' + popularTopics[i].id + '"><img src="img/logo.png" alt="" id="t' + popularTopics[i].id + '"></div>' +
									'<div class="topic-content" id="t' + popularTopics[i].id + '">' +
										'<div class="topic-name" id="t' + popularTopics[i].id + '">' + popularTopics[i].name + '</div>' +
										'<div class="topic-messages" id="t' + popularTopics[i].id + '">' + popularTopics[i].messages + ' сообщений</div>' +
									'</div>' +
								'</div>'
		}

		block = document.getElementsByClassName('topics-wrapper')[0]
		block.innerHTML = ''
		for(let i = 0; i < topics.length; i++) {
			let star = 'star'
			if (topics[i].isPopular == 0) {
				star = 'starEmpty'
			}
			block.innerHTML += '<div class="topic" id="t' + topics[i].id + '">' +
									'<div class="topic-img" id="t' + topics[i].id + '"><img src="img/logo.png" alt="" id="t' + topics[i].id + '"></div>' +
									'<div class="topic-content" id="t' + topics[i].id + '">' +
										'<div class="topic-name" id="t' + topics[i].id + '">' + topics[i].name + '</div>' +
										'<div class="topic-messages" id="t' + topics[i].id + '">' + topics[i].messages + ' сообщений</div>' +
									'</div>' +
									'<div class="x" id="x' + topics[i].id + '"><img src="img/x.png" alt="" id="x' + topics[i].id + '"></div>' +
									'<div class="star" id="s' + topics[i].id + '"><img src="img/' + star + '.png" alt="" id="s' + topics[i].id + '"></div>' +
								'</div>'
		}
		document.getElementsByClassName('new-topic-header')[0].innerHTML = 'Создать новыю тему'
		document.getElementsByClassName('new-topic-btn')[0].style.display = 'inline'
		document.getElementsByClassName('new-message-btn')[0].style.display = 'none'
		document.getElementsByClassName('export-btn')[0].style.display = 'none'
		if (user.admin == 1) {
			let xArray = document.getElementsByClassName('x')
			let starArray = document.getElementsByClassName('star')
			for (let i = 0; i < xArray.length; i++) {
				xArray[i].style.display = 'block'
				starArray[i].style.display = 'block'
			}
		}
		linksReload()
	})
}

topicsRender()

document.getElementsByClassName('search-input')[0].addEventListener('input', () => {
	let val = document.getElementsByClassName('search-input')[0].value
	let inp = document.getElementsByClassName('filter-input')[0].checked
	let resultBlock = document.getElementsByClassName('search-results')[0]
	resultBlock.innerHTML = ''
	if (val.length != 0) {
		for (let i = 0; i < topics.length; i++) {
			let flag = true
			for (let j = 0; j < val.length; j++) {
				if (topics[i].name[j].toLowerCase() != val[j].toLowerCase()) {
					flag = false
				}
			}
			if (inp) {
				if (topics[i].messages == 0) {
					flag = false
				}
			}
			if (flag) {
				resultBlock.innerHTML += '<div class="topic short" id="t' + topics[i].id + '">' +
										'<div class="topic-img" id="t' + topics[i].id + '"><img src="img/logo.png" alt="" id="t' + topics[i].id + '"></div>' +
										'<div class="topic-content" id="t' + topics[i].id + '">' +
											'<div class="topic-name" id="t' + topics[i].id + '">' + topics[i].name + '</div>' +
											'<div class="topic-messages" id="t' + topics[i].id + '">' + topics[i].messages + ' сообщений</div>' +
										'</div>' +
									'</div>'
			}
		}
		linksReload()
	}
})

document.getElementsByClassName('nav-item')[0].addEventListener('click', () => {
	if (user.id) {
		document.getElementsByClassName('aboutus')[0].style.display = 'none'
		document.getElementsByClassName('content')[0].style.display = 'none'
		document.getElementsByClassName('profile')[0].style.display = 'flex'
		document.getElementsByClassName('profile-user-name')[0].innerHTML = user.nickname
		document.getElementsByClassName('user-age')[0].innerHTML = user.age
		document.getElementsByClassName('d1')[0].innerHTML = user.description
		document.getElementsByClassName('user-age-input')[0].value = user.age
		document.getElementsByClassName('d2')[0].value = user.description
		document.getElementsByClassName('user-age')[0].style.display = 'inline'
		document.getElementsByClassName('user-age-input')[0].style.display = 'none'
		document.getElementsByClassName('d1')[0].style.display = 'inline'
		document.getElementsByClassName('d2')[0].style.display = 'none'
		document.getElementsByClassName('statistics')[0].style.display = 'none'
		userStatusRender()
	}
})

document.getElementsByClassName('nav-item')[1].addEventListener('click', () => {
	document.getElementsByClassName('aboutus')[0].style.display = 'none'
	document.getElementsByClassName('content')[0].style.display = 'flex'
	document.getElementsByClassName('loginBlock')[0].style.display = 'none'
	document.getElementsByClassName('signinBlock')[0].style.display = 'none'
	document.getElementsByClassName('profile')[0].style.display = 'none'
	document.getElementsByClassName('statistics')[0].style.display = 'none'
	topicsRender()
})

document.getElementsByClassName('nav-item')[2].addEventListener('click', () => {
	document.getElementsByClassName('aboutus')[0].style.display = 'block'
	document.getElementsByClassName('content')[0].style.display = 'none'
	document.getElementsByClassName('loginBlock')[0].style.display = 'none'
	document.getElementsByClassName('signinBlock')[0].style.display = 'none'
	document.getElementsByClassName('profile')[0].style.display = 'none'
	document.getElementsByClassName('statistics')[0].style.display = 'none'
})

document.getElementsByClassName('login')[0].addEventListener('click', () => {
	document.getElementsByClassName('aboutus')[0].style.display = 'none'
	document.getElementsByClassName('content')[0].style.display = 'none'
	document.getElementsByClassName('signinBlock')[0].style.display = 'none'
	document.getElementsByClassName('loginBlock')[0].style.display = 'flex'
})

document.getElementsByClassName('signin')[0].addEventListener('click', () => {
	document.getElementsByClassName('aboutus')[0].style.display = 'none'
	document.getElementsByClassName('content')[0].style.display = 'none'
	document.getElementsByClassName('loginBlock')[0].style.display = 'none'
	document.getElementsByClassName('signinBlock')[0].style.display = 'flex'
})

document.getElementsByClassName('exit')[0].addEventListener('click', () => {
	document.getElementsByClassName('aboutus')[0].style.display = 'none'
	document.getElementsByClassName('content')[0].style.display = 'flex'
	document.getElementsByClassName('profile')[0].style.display = 'none'
	document.getElementsByClassName('statistics')[0].style.display = 'none'
	user = {}
	userStatusRender()
})

document.getElementsByClassName('edit')[0].addEventListener('click', () => {
	document.getElementsByClassName('user-age')[0].style.display = 'none'
	document.getElementsByClassName('user-age-input')[0].style.display = 'inline'
})

document.getElementsByClassName('edit')[1].addEventListener('click', () => {
	document.getElementsByClassName('d1')[0].style.display = 'none'
	document.getElementsByClassName('d2')[0].style.display = 'inline'
})

document.getElementsByClassName('statistics-btn')[0].addEventListener('click', () => {
	document.getElementsByClassName('profile')[0].style.display = 'none'
	document.getElementsByClassName('statistics')[0].style.display = 'block'
	document.getElementsByClassName('counter')[0].innerHTML = usersCount
	document.getElementsByClassName('counter')[1].innerHTML = topics.length
	document.getElementsByClassName('counter')[2].innerHTML = allMessages.length
	let messageCountsArray = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
	for (let i = 0; i < 24; i++) {
		for (let j = 0; j < allMessages.length; j++) {
			let h = +(allMessages[j].time[0] + allMessages[j].time[1])
			if (h == i) {
				messageCountsArray[Math.floor(i/2)] += 1
			}
		}
	}
	let heightArray = messageCountsArray.map((item) => Math.round(item / Math.max(...messageCountsArray) * 100) * 0.35 + 2)
	let graphColums = document.getElementsByClassName('graph-colum')
	for (let i = 0; i < graphColums.length; i++) {
		graphColums[i].style.height = heightArray[i] + 'vh'
	}
})

document.getElementsByClassName('edit-btn')[0].addEventListener('click', () => {
	let age = document.getElementsByClassName('user-age-input')[0].value
	let desc = document.getElementsByClassName('d2')[0].value
	if (age != user.age || desc != user.description) {
		fetch("http://localhost:5000/userdataupdate",
		{
			method: "POST",
			headers: {
			    "Content-Type": "application/json",
			},
			body: JSON.stringify({id: user.id, age: age, desc: desc}),
		})
		.then(res => res.json())
		.then((res) => {
			if (res == 0) {
				user.age = +age
				user.description = desc
				document.getElementsByClassName('profile-user-name')[0].innerHTML = user.nickname
				document.getElementsByClassName('user-age')[0].innerHTML = user.age
				document.getElementsByClassName('d1')[0].innerHTML = user.description
				document.getElementsByClassName('user-age-input')[0].value = user.age
				document.getElementsByClassName('d2')[0].value = user.description
				document.getElementsByClassName('user-age')[0].style.display = 'inline'
				document.getElementsByClassName('user-age-input')[0].style.display = 'none'
				document.getElementsByClassName('d1')[0].style.display = 'inline'
				document.getElementsByClassName('d2')[0].style.display = 'none'
			} else {
				alert('Что то пошло не так, попробуйте еще раз')
			}
		})
	}
})

document.getElementsByClassName('loginBlock-submit')[0].addEventListener('click', () => {
	let login = document.getElementsByClassName('li')[0].value
	let password = document.getElementsByClassName('pi')[0].value
	if (login.length != 0 && password.length != 0) {
		fetch("http://localhost:5000/login",
		{
			method: "POST",
			headers: {
			    "Content-Type": "application/json",
			},
			body: JSON.stringify({login: login, password: password}),
		})
		.then(res => res.json())
		.then((res) => {
			if (res.length != 0) {
				user = res[0]
				document.getElementsByClassName('content')[0].style.display = 'flex'
				document.getElementsByClassName('loginBlock')[0].style.display = 'none'
				topicsRender()
				userStatusRender()
			} else {
				alert('Данные введены неправильно')
			}
		})
	} else {
		alert('Заполните все поля')
	}
})
document.getElementsByClassName('signinBlock-submit')[0].addEventListener('click', () => {
	let login = document.getElementsByClassName('li')[1].value
	let password1 = document.getElementsByClassName('pi')[1].value
	let password2 = document.getElementsByClassName('pi')[2].value
	if (login.length != 0 && password1.length != 0 && password2.length != 0) {
		if (password1 == password2) {
			fetch("http://localhost:5000/logincheck",
			{
				method: "POST",
				headers: {
				    "Content-Type": "application/json",
				},
				body: JSON.stringify({login: login}),
			})
			.then(res => res.json())
			.then((res) => {
				if (res.length == 0) {
					fetch("http://localhost:5000/register",
					{
						method: "POST",
						headers: {
						    "Content-Type": "application/json",
						},
						body: JSON.stringify({login: login, password: password1}),
					})
					.then(res => res.json())
					.then((res) => {
						if (res == 0) {
							fetch("http://localhost:5000/login",
							{
								method: "POST",
								headers: {
								    "Content-Type": "application/json",
								},
								body: JSON.stringify({login: login, password: password1}),
							})
							.then(res => res.json())
							.then((res) => {
									user = res[0]
							})
							document.getElementsByClassName('content')[0].style.display = 'flex'
							document.getElementsByClassName('signinBlock')[0].style.display = 'none'
							topicsRender()
							userStatusRender()
						} else {
							alert("Что то пошло не так, попробуйте еще раз")
						}
					})
				} else {
					alert('Пользователь с таким именем уже существует')
				}
			})
		} else {
			alert("Пароли не совпадают")
		}
	} else {
		alert('Заполните все поля')
	}
})

let userStatusRender = () => {
	if (user.id) {
		document.getElementsByClassName('login')[0].style.display = 'none'
		document.getElementsByClassName('signin')[0].style.display = 'none'
		document.getElementsByClassName('exit')[0].style.display = 'block'
		document.getElementsByClassName('new-topic')[0].style.display = 'block'
		
		if (user.admin == 1) {
			let xArray = document.getElementsByClassName('x')
			let starArray = document.getElementsByClassName('star')
			for (let i = 0; i < xArray.length; i++) {
				xArray[i].style.display = 'block'
				starArray[i].style.display = 'block'
			}
			document.getElementsByClassName('statistics-btn')[0].style.display = 'inline'
			fetch('http://localhost:5000/userscount').then(res => res.json()).then((res) => {
				usersCount = res[0]["COUNT(*)"]
				fetch('http://localhost:5000/allmessages').then(res => res.json()).then((res) => {
					allMessages = []
					for (let i = 0; i < res.length; i++) {
						allMessages.push(res[i])
					}
				})
			})
		} else {
			document.getElementsByClassName('statistics-btn')[0].style.display = 'none'
			usersCount = 0
			allMessages = []
		}
	} else {
		document.getElementsByClassName('login')[0].style.display = 'block'
		document.getElementsByClassName('signin')[0].style.display = 'block'
		document.getElementsByClassName('exit')[0].style.display = ' none'
		document.getElementsByClassName('new-topic')[0].style.display = 'none'
		document.getElementsByClassName('statistics-btn')[0].style.display = 'none'

		let xArray = document.getElementsByClassName('x')
		let starArray = document.getElementsByClassName('star')
		for (let i = 0; i < xArray.length; i++) {
			xArray[i].style.display = 'none'
			starArray[i].style.display = 'none'
		}
	}
}

setTimeout(() => {
	userStatusRender()
	document.getElementsByClassName('new-topic-btn')[0].addEventListener('click', () => {
		let inp = document.getElementsByClassName('inp')[0]
		if (inp.value.length != 0) {
			fetch("http://localhost:5000/newtopic",
			{
				method: "POST",
				headers: {
				    "Content-Type": "application/json",
				},
				body: JSON.stringify({name: inp.value}),
			})
			.then(res => res.json())
			.then((res) => {
				inp.value = ''
				topicsRender()
			})
		}
	})
	document.getElementsByClassName('new-message-btn')[0].addEventListener('click', () => {
		let inp = document.getElementsByClassName('inp')[0]
		if (inp.value.length != 0) {
			fetch("http://localhost:5000/newmessage",
			{
				method: "POST",
				headers: {
				    "Content-Type": "application/json",
				},
				body: JSON.stringify({
					topic_id: currentTopic.id,
					user_name: user.nickname,
					message: inp.value
				}),
			})
			.then(res => res.json())
			.then((res) => {
				inp.value = ''
				topicRender(currentTopic.id, currentTopic.name)
			})
		}
	})
	document.getElementsByClassName('export-btn')[0].addEventListener('click', () => {
		fetch("http://localhost:5000/export",
		{
			method: "POST",
			headers: {
			    "Content-Type": "application/json",
			},
			body: JSON.stringify({id: currentTopic.id}),
		})
		.then(res => res.json())
		.then((res) => {
			if (res == 0) {
				alert("Данные успешно экспортированы")
			} else {
				alert("Что то пошло не так, попробуйте еще раз")
			}
		})
	})
	document.getElementsByClassName('statistics-btn')[0].addEventListener('click', () => {

	})
}, 80)