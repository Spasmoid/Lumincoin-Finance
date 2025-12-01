export class Login {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        if (localStorage.getItem('accessToken')) {
            this.openNewRoute('/');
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
            const response = await fetch('http://localhost:3000/api/login',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: this.emailInput.value,
                    password: this.passwordInput.value,
                    rememberMe: this.rememberInput.checked
                })
            });

            const result = await response.json();
            if (result.error || !result.tokens.accessToken || !result.tokens.refreshToken || !result.user.name || !result.user.lastName || !result.user.id) {
                this.commonError.style.display = 'block';
                return;
            }

            localStorage.setItem('accessToken', result.tokens.accessToken);
            localStorage.setItem('refreshToken', result.tokens.refreshToken);
            localStorage.setItem('userData', JSON.stringify({name: result.user.name, lastName: result.user.lastName, id: result.user.id}));

            this.openNewRoute('/');
        }
    }
}