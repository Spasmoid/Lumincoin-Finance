import {Main} from "./components/main.js";
import {Login} from "./components/auth/login.js";
import {Signup} from "./components/auth/signup.js";
import {Logout} from "./components/auth/logout.js";
import {FileUtils} from "./utils/file-utils.js";
import {List} from "./components/categories/list.js";
import {Create} from "./components/categories/create.js";
import {Edit} from "./components/categories/edit.js";
import {IncomesList} from "./components/categories/incomes/incomes-list.js";
import {IncomesCreate} from "./components/categories/incomes/incomes-create.js";
import {IncomesEdit} from "./components/categories/incomes/incomes-edit.js";
import {OutcomesList} from "./components/categories/outcomes/outcomes-list.js";
import {OutcomesCreate} from "./components/categories/outcomes/outcomes-create.js";
import {OutcomesEdit} from "./components/categories/outcomes/outcomes-edit.js";
import {HttpUtils} from "./utils/http-utils.js";
import {IncomesDelete} from "./components/categories/incomes/incomes-delete.js";
import {OutcomesDelete} from "./components/categories/outcomes/outcomes-delete.js";
import {Delete} from "./components/categories/delete.js";

export class Router {
    constructor() {
        this.titlePageElement = document.getElementById('title');
        this.contentPageElement = document.getElementById('content');
        this.userName = null;
        this.balance = null;

        this.initEvents();

        this.routes = [
            {
                route: '/',
                title: 'Главная',
                filePathTemplate: '/templates/pages/main.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    document.body.classList.remove('login-page');
                    document.body.style.height = 'auto';
                    new Main(this.openNewRoute.bind(this));
                },
                scripts: ['Chart.min.js']
            },
            {
                route: '/404',
                title: 'Страница не найдена',
                useLayout: false,
                filePathTemplate: '/templates/pages/404.html'
            },
            {
                route: '/login',
                title: 'Авторизация',
                filePathTemplate: '/templates/pages/auth/login.html',
                useLayout: false,
                load: () => {
                    document.body.classList.add('login-page');
                    document.body.style.height = '100vh';
                    new Login(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/signup',
                title: 'Регистрация',
                filePathTemplate: '/templates/pages/auth/signup.html',
                useLayout: false,
                load: () => {
                    document.body.classList.add('login-page');
                    document.body.style.height = '100vh';
                    new Signup(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/logout',
                load: () => {
                    new Logout(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/list',
                title: 'Доходы и расходы',
                filePathTemplate: '/templates/pages/categories/list.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new List(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/create',
                title: 'Создание дохода/расхода',
                filePathTemplate: '/templates/pages/categories/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Create(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/edit',
                title: 'Редактирование дохода/расхода',
                filePathTemplate: '/templates/pages/categories/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new Edit(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/delete',
                load: () => {
                    new Delete(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/incomes-list',
                title: 'Доходы',
                filePathTemplate: '/templates/pages/categories/incomes/list.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new IncomesList(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/incomes-create',
                title: 'Создание категории доходов',
                filePathTemplate: '/templates/pages/categories/incomes/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new IncomesCreate(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/incomes-edit',
                title: 'Редактирование категории доходов',
                filePathTemplate: '/templates/pages/categories/incomes/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new IncomesEdit(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/incomes-delete',
                load: () => {
                    new IncomesDelete(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/outcomes-list',
                title: 'Расходы',
                filePathTemplate: '/templates/pages/categories/outcomes/list.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OutcomesList(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/outcomes-create',
                title: 'Создание категории расходов',
                filePathTemplate: '/templates/pages/categories/outcomes/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OutcomesCreate(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/outcomes-edit',
                title: 'Редактирование категории расходов',
                filePathTemplate: '/templates/pages/categories/outcomes/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OutcomesEdit(this.openNewRoute.bind(this));
                }
            },
            {
                route: '/outcomes-delete',
                load: () => {
                    new OutcomesDelete(this.openNewRoute.bind(this));
                }
            }
        ];
    }

    initEvents() {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this));
        window.addEventListener('popstate', this.activateRoute.bind(this));
        document.addEventListener('click', this.clickHandler.bind(this));
    }

    async openNewRoute(url) {
        history.pushState({}, '', url);
        await this.activateRoute();
    }

    async clickHandler(e) {
        let element = null;
        if (e.target.nodeName === 'A') {
            element = e.target;
        } else if (e.target.parentNode.nodeName === 'A') {
            element = e.target.parentNode;
        }

        if (element) {
            e.preventDefault();

            const url = element.href.replace(window.location.origin, '');
            if (!url || url.startsWith('javascript:void(0)')) {
                return;
            }

            await this.openNewRoute(url);
        }
    }

    async activateRoute() {

        const urlRoute = window.location.pathname;
        const newRoute = this.routes.find(item => item.route === urlRoute);

        const publicRoutes = ['/login', '/signup', '/logout'];

        if (!publicRoutes.includes(urlRoute)) {
            if (!HttpUtils.checkToken()) {
                history.pushState({}, '', '/login');
                return await this.activateRoute();
            }
        }

        if (newRoute) {
            if (newRoute.scripts && newRoute.scripts.length > 0) {
                for (const script of newRoute.scripts) {
                    await FileUtils.loadPageScript('/js/' + script);
                }
            }

            if (newRoute.title) {
                this.titlePageElement.innerText = newRoute.title + ' | Lumincoin Finance';
            }

            if (newRoute.filePathTemplate) {
                if (newRoute.useLayout) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.useLayout).then(response => response.text());
                    this.contentPageElement = document.getElementById('content-layout');

                    this.profileNameElement = document.getElementById('profile-name');
                    if (!this.userName) {
                        let userData = localStorage.getItem('userData');
                        if (userData) {
                            userData = JSON.parse(userData);
                            if (userData.name && userData.lastName) {
                                this.userName = `${userData.name} ${userData.lastName}`;
                            }
                        }
                    }
                    this.profileNameElement.innerText = this.userName;

                    this.balanceElement = document.getElementById('balance');
                    if (!this.balance) {
                        let currentBalance = localStorage.getItem('balance');
                        if (currentBalance) {
                            currentBalance = JSON.parse(currentBalance);
                            this.balance = currentBalance;
                        }
                    }
                    this.balanceElement.innerText = this.balance;

                    this.activateMenuItem(newRoute);

                } else {
                    this.contentPageElement = document.getElementById('content');
                }
                this.contentPageElement.innerHTML = await fetch(newRoute.filePathTemplate).then(response => response.text());
            }

            if (newRoute.load && typeof newRoute.load === 'function') {
                newRoute.load();
            }
        } else {
            history.pushState({}, '', '/404');
            await this.activateRoute();
        }
    }

    activateMenuItem(route) {
        document.querySelectorAll('.sidebar .nav-link').forEach(item => {
            const href = item.getAttribute('href');
            if ((route.route.includes(href) && href !== '/') || (route.route === '/' && href === '/')) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        document.querySelectorAll('.sidebar .has-treeview').forEach(treeItem => {
            const toggleLink = treeItem.querySelector('.nav-link');
            const hasActiveChild = treeItem.querySelector('.nav-link.active');

            if (hasActiveChild && hasActiveChild !== toggleLink) {
                treeItem.classList.add('menu-open');
                if (toggleLink) toggleLink.classList.add('active');
            } else {
                treeItem.classList.remove('menu-open');
                if (toggleLink) toggleLink.classList.remove('active');
            }
        });
    }
}