import {HttpUtils} from "../../utils/http-utils";
import {CategoriesResponseType, CategoryType} from "../../types/categories-response.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {OperationResponseType} from "../../types/operations-response.type";

export class Create {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly type: string | null;
    private typeInputElement: HTMLElement | null;
    private categoryInputElement: HTMLElement | null;
    private sumInputElement: HTMLElement | null;
    private dateInputElement: HTMLElement | null;
    private commentInputElement: HTMLElement | null;
    private createButtonElement: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.type = new URLSearchParams(window.location.search).get('type');

        this.typeInputElement = null;
        this.categoryInputElement = null;
        this.sumInputElement = null;
        this.dateInputElement = null;
        this.commentInputElement = null;
        this.createButtonElement = null;

        this.init();
    }

    private init(): void {
        this.typeInputElement = document.getElementById('type-select');
        if (this.typeInputElement && this.type) {
            (this.typeInputElement as HTMLInputElement).value = this.type;
            this.typeInputElement.addEventListener('change', () => {
                this.getCategories().then();
            });
        }

        this.categoryInputElement = document.getElementById('category-select');
        if (this.categoryInputElement) {
            this.categoryInputElement.addEventListener('change', () => {
                (this.categoryInputElement as HTMLSelectElement).style.color = '#495057';
            });
        }

        this.sumInputElement = document.getElementById('input-sum');
        this.dateInputElement = document.getElementById('input-date');
        this.commentInputElement = document.getElementById('input-comment');

        this.createButtonElement = document.getElementById('create-button');
        if (this.createButtonElement) {
            this.createButtonElement.addEventListener('click', this.createOperation.bind(this));
        }

        this.getCategories().then();
    }

    private async getCategories(): Promise<void> {
        if (this.categoryInputElement) {
            this.categoryInputElement.innerHTML = '<option value="" disabled selected hidden>Выберите категорию</option>';
            this.categoryInputElement.style.color = '#929ba2';
        }
        let categories: CategoryType[] = [];

        if (this.typeInputElement) {
            if ((this.typeInputElement as HTMLInputElement).value && (this.typeInputElement as HTMLInputElement).value === 'income') {
                const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/income');
                if (result.error) {
                    if ('redirect' in result) {
                        this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                        return;
                    }
                    return;
                }
                categories = result.response as CategoryType[];

            } else if ((this.typeInputElement as HTMLInputElement).value && (this.typeInputElement as HTMLInputElement).value === 'expense') {
                const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/expense');
                if (result.error) {
                    if ('redirect' in result) {
                        this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                        return;
                    }
                    return;
                }
                categories = result.response as CategoryType[];

            } else {
                return;
            }
        }

        if (this.categoryInputElement) {
            for (let i = 0; i < categories.length; i++) {
                const optionElement: HTMLOptionElement = document.createElement('option');
                optionElement.value = categories[i].id.toString();
                optionElement.innerText = categories[i].title;
                this.categoryInputElement.appendChild(optionElement);
            }
        }
    }

    private validateFields(): boolean {
        let isValid = true;

        if (this.typeInputElement) {
            if ((this.typeInputElement as HTMLSelectElement).value) {
                this.typeInputElement.classList.remove('is-invalid');
            } else {
                this.typeInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.categoryInputElement) {
            if ((this.categoryInputElement as HTMLSelectElement).value) {
                this.categoryInputElement.classList.remove('is-invalid');
            } else {
                this.categoryInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.sumInputElement) {
            if ((this.sumInputElement as HTMLInputElement).value && Number((this.sumInputElement as HTMLInputElement).value) >= 0) {
                this.sumInputElement.classList.remove('is-invalid');
            } else {
                this.sumInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.dateInputElement) {
            if ((this.dateInputElement as HTMLInputElement).value) {
                this.dateInputElement.classList.remove('is-invalid');
            } else {
                this.dateInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.commentInputElement) {
            if ((this.commentInputElement as HTMLInputElement).value) {
                this.commentInputElement.classList.remove('is-invalid');
            } else {
                this.commentInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async createOperation(): Promise<void> {
        if (this.validateFields()) {
            if (!this.typeInputElement || !this.sumInputElement || !this.dateInputElement || !this.commentInputElement || !this.categoryInputElement) return;
            const data = {
                type: (this.typeInputElement as HTMLSelectElement).value,
                amount: Number((this.sumInputElement as HTMLInputElement).value),
                date: (this.dateInputElement as HTMLInputElement).value,
                comment: (this.commentInputElement as HTMLInputElement).value,
                category_id: Number((this.categoryInputElement as HTMLSelectElement).value),
            }

            const result: DefaultResponseType | OperationResponseType = await HttpUtils.request('/operations', 'POST', true, data);

            if (result.error) {
                if ('redirect' in result) {
                    this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                    return;
                }
                return;
            }

            await this.openNewRoute('/list');
            return;
        }
    }
}