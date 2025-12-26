import {HttpUtils} from "../../utils/http-utils";
import {DefaultResponseType} from "../../types/default-response.type";
import {SignupResponseType} from "../../types/signup-response.type";

export class Signup {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly nameInput: HTMLElement | null;
    readonly lastnameInput: HTMLElement | null;
    readonly emailInput: HTMLElement | null;
    readonly passwordInput: HTMLElement | null;
    readonly passwordRepeatInput: HTMLElement | null;
    readonly commonError: HTMLElement | null;
    readonly submitButton: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        if (localStorage.getItem('accessToken')) {
            this.openNewRoute('/').then();
        }

        this.nameInput = document.getElementById("name-input");
        this.lastnameInput = document.getElementById("lastname-input");
        this.emailInput = document.getElementById("email-input");
        this.passwordInput = document.getElementById("password-input");
        this.passwordRepeatInput = document.getElementById("password-repeat-input");
        this.commonError = document.getElementById('common-error');
        this.submitButton = document.getElementById("submit-button");

        if (this.submitButton) {
            this.submitButton.addEventListener('click', this.signup.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.nameInput){
            if ((this.nameInput as HTMLInputElement).value && (this.nameInput as HTMLInputElement).value.match(/^[A-Za-zА-Яа-яЁё]+$/)) {
                this.nameInput.classList.remove('is-invalid');
            } else {
                this.nameInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.lastnameInput) {
            if ((this.lastnameInput as HTMLInputElement).value && (this.lastnameInput as HTMLInputElement).value.match(/^[A-Za-zА-Яа-яЁё]+$/)) {
                this.lastnameInput.classList.remove('is-invalid');
            } else {
                this.lastnameInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.emailInput) {
            if ((this.emailInput as HTMLInputElement).value && (this.emailInput as HTMLInputElement).value.match(/^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+$/)) {
                this.emailInput.classList.remove('is-invalid');
            } else {
                this.emailInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordInput && this.passwordRepeatInput) {
            if ((this.passwordInput as HTMLInputElement).value.length >= 6) {
                this.passwordInput.classList.remove('is-invalid');
            } else {
                this.passwordInput.classList.add('is-invalid');
                isValid = false;
            }

            if ((this.passwordRepeatInput as HTMLInputElement).value.length >= 6 && (this.passwordRepeatInput as HTMLInputElement).value === (this.passwordInput as HTMLInputElement).value) {
                this.passwordRepeatInput.classList.remove('is-invalid');
            } else {
                this.passwordRepeatInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    async signup() {
        if (this.commonError) {
            this.commonError.style.display = 'none';
        }

        if (!this.nameInput || !this.lastnameInput || !this.emailInput || !this.passwordInput || !this.passwordRepeatInput) return;

        if (this.validateForm()) {
            const data = {
                name: (this.nameInput as HTMLInputElement).value,
                lastName: (this.lastnameInput as HTMLInputElement).value,
                email: (this.emailInput as HTMLInputElement).value,
                password: (this.passwordInput as HTMLInputElement).value,
                passwordRepeat: (this.passwordRepeatInput as HTMLInputElement).value
            }
            const result: DefaultResponseType | SignupResponseType = await HttpUtils.request('/signup', 'POST', false, data);

            if (result.error) {
                if ('message' in result.response && result.response.message.startsWith('User with given email already exist')) {
                    if (this.commonError) {
                        this.commonError.style.display = 'block';
                    }
                }
                return;
            }

            if (!('user' in result.response) || !result.response.user.name || !result.response.user.lastName || !result.response.user.id || !result.response.user.email) {
                if (this.commonError) {
                    this.commonError.style.display = 'block';
                }
                return;
            }

            await this.openNewRoute('/login?registered=true');
        }
    }
}