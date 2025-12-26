import {HttpUtils} from "../../utils/http-utils";
import {DefaultResponseType} from "../../types/default-response.type";
import {LoginResponseType} from "../../types/login-response.type";

export class Login {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly emailInput: HTMLElement | null;
    readonly passwordInput: HTMLElement | null;
    readonly rememberInput: HTMLElement | null;
    readonly commonError: HTMLElement | null;
    readonly submitButton: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        if (localStorage.getItem('accessToken')) {
            this.openNewRoute('/').then();
        }

        if (new URLSearchParams(window.location.search).get('registered')) {
            $('#toast').toast('show');
        }

        this.emailInput = document.getElementById('email-input');
        this.passwordInput = document.getElementById('password-input');
        this.rememberInput = document.getElementById('remember-me');
        this.commonError = document.getElementById('common-error');
        this.submitButton = document.getElementById('submit-button');

        if (this.submitButton) {
            this.submitButton.addEventListener('click', this.login.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid: boolean = true;

        if (this.emailInput) {
            if ((this.emailInput as HTMLInputElement).value && (this.emailInput as HTMLInputElement).value.match(/^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+$/)) {
                this.emailInput.classList.remove('is-invalid');
            } else {
                this.emailInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordInput) {
            if ((this.passwordInput as HTMLInputElement).value.length >= 6) {
                this.passwordInput.classList.remove('is-invalid');
            } else {
                this.passwordInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async login(): Promise<void> {
        if (this.commonError) {
            this.commonError.style.display = 'none';
        }

        if (!this.emailInput || !this.passwordInput || !this.rememberInput) return;

        if (this.validateForm()) {
            const data = {
                email: (this.emailInput as HTMLInputElement).value,
                password: (this.passwordInput as HTMLInputElement).value,
                rememberMe: (this.rememberInput as HTMLInputElement).checked
            }
            const result: DefaultResponseType | LoginResponseType = await HttpUtils.request('/login', 'POST', false, data);

            if (result.error || !('tokens' in result.response) || !('user' in result.response)) {
                if (this.commonError) {
                    this.commonError.style.display = 'block';
                }
                return;
            }

            if (!result.response.tokens.accessToken || !result.response.tokens.refreshToken || !result.response.user.name || !result.response.user.lastName || !result.response.user.id) {
                if (this.commonError) {
                    this.commonError.style.display = 'block';
                }
                return;
            }

            localStorage.setItem('accessToken', result.response.tokens.accessToken);
            localStorage.setItem('refreshToken', result.response.tokens.refreshToken);
            localStorage.setItem('userData', JSON.stringify({name: result.response.user.name, lastName: result.response.user.lastName, id: result.response.user.id}));

            await this.openNewRoute('/');
        }
    }
}