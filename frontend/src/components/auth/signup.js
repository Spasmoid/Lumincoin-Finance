export class Signup {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        if (localStorage.getItem('accessToken')) {
            this.openNewRoute('/');
        }

        this.nameInput = document.getElementById("name-input");
        this.lastnameInput = document.getElementById("lastname-input");
        this.emailInput = document.getElementById("email-input");
        this.passwordInput = document.getElementById("password-input");
        this.passwordRepeatInput = document.getElementById("password-repeat-input");
        this.commonError = document.getElementById('common-error');

        document.getElementById("submit-button").addEventListener('click', this.signup.bind(this));
    }

    validateForm() {
        let isValid = true;

        if (this.nameInput.value && this.nameInput.value.match(/^[A-Za-zА-Яа-яЁё]+$/)) {
            this.nameInput.classList.remove('is-invalid');
        } else {
            this.nameInput.classList.add('is-invalid');
            isValid = false;
        }

        if (this.lastnameInput.value && this.lastnameInput.value.match(/^[A-Za-zА-Яа-яЁё]+$/)) {
            this.lastnameInput.classList.remove('is-invalid');
        } else {
            this.lastnameInput.classList.add('is-invalid');
            isValid = false;
        }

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

        if (this.passwordRepeatInput.value.length >= 6 && this.passwordRepeatInput.value === this.passwordInput.value) {
            this.passwordRepeatInput.classList.remove('is-invalid');
        } else {
            this.passwordRepeatInput.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

    async signup() {
        this.commonError.style.display = 'none';

        if (this.validateForm()) {
            const signupResponse = await fetch('http://localhost:3000/api/signup',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: this.nameInput.value,
                    lastName: this.lastnameInput.value,
                    email: this.emailInput.value,
                    password: this.passwordInput.value,
                    passwordRepeat: this.passwordRepeatInput.value
                })
            });

            const signupResult = await signupResponse.json();
            if (signupResult.error || !signupResult.user.name || !signupResult.user.lastName || !signupResult.user.id || !signupResult.user.email) {
                if (signupResult.message && signupResult.message.contains('User with given email already exist')) {
                    this.commonError.style.display = 'block';
                }
                return;
            }

            const loginResponse = await fetch('http://localhost:3000/api/login',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: signupResult.user.email,
                    password: this.passwordInput.value,
                    rememberMe: false
                })
            });

            const loginResult = await loginResponse.json();
            if (loginResult.error || !loginResult.tokens.accessToken || !loginResult.tokens.refreshToken || !loginResult.user.name || !loginResult.user.lastName || !loginResult.user.id) {
                return;
            }

            localStorage.setItem('accessToken', loginResult.tokens.accessToken);
            localStorage.setItem('refreshToken', loginResult.tokens.refreshToken);
            localStorage.setItem('userData', JSON.stringify({name: loginResult.user.name, lastName: loginResult.user.lastName, id: loginResult.user.id}));

            this.openNewRoute('/');
        }
    }
}