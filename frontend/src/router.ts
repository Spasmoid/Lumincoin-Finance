import {Main} from "./components/main";
import {Login} from "./components/auth/login";
import {Signup} from "./components/auth/signup";
import {Logout} from "./components/auth/logout";
import {FileUtils} from "./utils/file-utils";
import {List} from "./components/categories/list";
import {Create} from "./components/categories/create";
import {Edit} from "./components/categories/edit";
import {IncomesList} from "./components/categories/incomes/incomes-list";
import {IncomesCreate} from "./components/categories/incomes/incomes-create";
import {IncomesEdit} from "./components/categories/incomes/incomes-edit";
import {OutcomesList} from "./components/categories/outcomes/outcomes-list";
import {OutcomesCreate} from "./components/categories/outcomes/outcomes-create";
import {OutcomesEdit} from "./components/categories/outcomes/outcomes-edit";
import {HttpUtils} from "./utils/http-utils";
import {IncomesDelete} from "./components/categories/incomes/incomes-delete";
import {OutcomesDelete} from "./components/categories/outcomes/outcomes-delete";
import {Delete} from "./components/categories/delete";
import {RoutesType} from "./types/routes.type";
import {UserDataType} from "./types/user-data.type";
import {DefaultResponseType} from "./types/default-response.type";
import {BalanceResponseType} from "./types/balance-response.type";

export class Router {
    readonly titlePageElement: HTMLElement | null;
    private contentPageElement: HTMLElement | null;
    private userName: string | null;
    private profileNameElement: HTMLElement | null;
    private balanceElement: HTMLElement | null;
    private routes: RoutesType[];

    constructor() {
        this.titlePageElement = document.getElementById('title');
        this.contentPageElement = document.getElementById('content');
        this.userName = null;
        this.profileNameElement = null;
        this.balanceElement = null;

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
                filePathTemplate: '/templates/pages/404.html',
                load: () => {}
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

    private initEvents(): void {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this));
        window.addEventListener('popstate', this.activateRoute.bind(this));
        document.addEventListener('click', this.clickHandler.bind(this));
    }

    public async openNewRoute(url: string): Promise<void> {
        history.pushState({}, '', url);
        await this.activateRoute();
    }

    private async clickHandler(e: Event): Promise<void> {
        let element: HTMLAnchorElement | null = null;
        const target = e.target as HTMLElement | null;
        if (target) {
            if (target.nodeName === 'A') {
                element = target as HTMLAnchorElement;
            } else if (target.parentNode && target.parentNode.nodeName === 'A') {
                element = target.parentNode as HTMLAnchorElement;
            }
        }

        if (element) {
            e.preventDefault();

            const url: string = (element as HTMLAnchorElement).href.replace(window.location.origin, '');
            if (!url || url.startsWith('javascript:void(0)')) {
                return;
            }

            await this.openNewRoute(url);
        }
    }

    private async activateRoute(): Promise<void> {

        const urlRoute: string = window.location.pathname;
        const newRoute: RoutesType | undefined = this.routes.find(item => item.route === urlRoute);

        const publicRoutes = ['/login', '/signup', '/logout'] as const;
        type PublicRoute = (typeof publicRoutes)[number];

        if (!publicRoutes.includes(urlRoute as PublicRoute)) {
            if (!HttpUtils.checkToken()) {
                history.pushState({}, '', '/login');
                await this.activateRoute();
                return;
            }
        }

        if (newRoute) {
            if (newRoute.scripts && newRoute.scripts.length > 0) {
                for (const script of newRoute.scripts) {
                    await FileUtils.loadPageScript('/js/' + script);
                }
            }

            if (newRoute.title && this.titlePageElement) {
                this.titlePageElement.innerText = newRoute.title + ' | Lumincoin Finance';
            }

            if (newRoute.filePathTemplate) {
                if (newRoute.useLayout && this.contentPageElement) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.useLayout).then(response => response.text());
                    this.contentPageElement = document.getElementById('content-layout');

                    this.profileNameElement = document.getElementById('profile-name');
                    if (!this.userName) {
                        if (localStorage.getItem('userData')) {
                            let userData: UserDataType = JSON.parse(localStorage.getItem('userData') as string);
                            if (userData.name && userData.lastName) {
                                this.userName = `${userData.name} ${userData.lastName}`;
                                if (this.profileNameElement) {
                                    this.profileNameElement.innerText = this.userName;
                                }
                            }
                        }
                    } else {
                        if (this.profileNameElement) {
                            this.profileNameElement.innerText = this.userName;
                        }
                    }
                    this.balanceElement = document.getElementById('balance');
                    const result: DefaultResponseType | BalanceResponseType = await HttpUtils.request('/balance', 'GET', true);
                    if ((result as DefaultResponseType).response.error !== undefined) {
                        throw new Error((result as DefaultResponseType).response.message);
                    }
                    if (this.balanceElement) {
                        this.balanceElement.innerText = (result as BalanceResponseType).response.balance.toString();
                    }
                    this.activateMenuItem(newRoute);

                } else {
                    this.contentPageElement = document.getElementById('content');
                }
                if (this.contentPageElement) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.filePathTemplate).then(response => response.text());
                }
            }

            if (newRoute.load && typeof newRoute.load === 'function') {
                newRoute.load();
            }
        } else {
            history.pushState({}, '', '/404');
            await this.activateRoute();
        }
    }

    activateMenuItem(route: RoutesType) {
        document.querySelectorAll('.sidebar .nav-link').forEach(item => {
            const href: string | null = item.getAttribute('href');
            if (href) {
                if ((route.route.includes(href) && href !== '/') || (route.route === '/' && href === '/')) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            }
        });

        document.querySelectorAll('.sidebar .has-treeview').forEach(treeItem => {
            const toggleLink: HTMLAnchorElement | null = treeItem.querySelector('.nav-link');
            const hasActiveChild: HTMLAnchorElement | null = treeItem.querySelector('.nav-link.active');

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