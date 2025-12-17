import {HttpUtils} from "../../utils/http-utils.js";

export class Login {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        if (localStorage.getItem('accessToken')) {
            this.openNewRoute('/');
        }

        if (new URLSearchParams(window.location.search).get('registered')) {
            $('#toast').toast('show');
        }

        this.emailInput = document.getElementById('email-input');
        this.passwordInput = document.getElementById('password-input');
        this.rememberInput = document.getElementById('remember-me');
        this.commonError = document.getElementById('common-error');

        document.getElementById('submit-button').addEventListener('click', this.login.bind(this));
    }

    validateForm() {
        let isValid = true;

        if (this.emailInput.value && this.emailInput.value.match(/^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+$/)) {
            this.emailInput.classList.remove('is-invalid');
        } else {
            this.emailInput.classList.add('is-invalid');
            isValid = false;
        }

        if (this.passwordInput.value.length >= 6) {
            this.passwordInput.classList.remove('is-invalid');
        } else {
            this.passwordInput.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

    async login() {
        this.commonError.style.display = 'none';

        if (this.validateForm()) {
            const data = {
                email: this.emailInput.value,
                password: this.passwordInput.value,
                rememberMe: this.rememberInput.checked
            }
            const result = await HttpUtils.request('/login', 'POST', false, data);

            if (result.error || !result.response.tokens.accessToken || !result.response.tokens.refreshToken || !result.response.user.name || !result.response.user.lastName || !result.response.user.id) {
                this.commonError.style.display = 'block';
                return;
            }

            localStorage.setItem('accessToken', result.response.tokens.accessToken);
            localStorage.setItem('refreshToken', result.response.tokens.refreshToken);
            localStorage.setItem('userData', JSON.stringify({name: result.response.user.name, lastName: result.response.user.lastName, id: result.response.user.id}));

            const balance = await HttpUtils.request('/balance', 'GET', true);
            if (balance.error) {
                return;
            }

            localStorage.setItem('balance', balance.response.balance);

            this.openNewRoute('/');
        }
    }
}