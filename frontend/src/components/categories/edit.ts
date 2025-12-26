import {HttpUtils} from "../../utils/http-utils";
import {CategoriesResponseType, CategoryType} from "../../types/categories-response.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {OperationResponseType, OperationType} from "../../types/operations-response.type";

export class Edit {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly id: string | null;
    private typeInputElement: HTMLElement | null;
    private categoryInputElement: HTMLElement | null;
    private sumInputElement: HTMLElement | null;
    private dateInputElement: HTMLElement | null;
    private commentInputElement: HTMLElement | null;
    private saveButtonElement: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.typeInputElement = null;
        this.categoryInputElement = null;
        this.sumInputElement = null;
        this.dateInputElement = null;
        this.commentInputElement = null;
        this.saveButtonElement = null;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            this.openNewRoute('/').then();
            return;
        }

        this.init();
    }
     private init(): void {
         this.typeInputElement = document.getElementById('type-select');
         this.categoryInputElement = document.getElementById('category-select');
         if (this.categoryInputElement) {
             this.categoryInputElement.addEventListener('change', () => {
                 (this.categoryInputElement as HTMLInputElement).style.color = '#495057';
             });
         }
         this.sumInputElement = document.getElementById('input-sum');
         this.dateInputElement = document.getElementById('input-date');
         this.commentInputElement = document.getElementById('input-comment');

         this.saveButtonElement = document.getElementById('save-button');
         if (this.saveButtonElement) {
             this.saveButtonElement.addEventListener('click', this.saveChanges.bind(this));
         }

         this.getOperation().then();
     }

    private async getCategories(): Promise<void> {
        if (this.categoryInputElement) {
            this.categoryInputElement.innerHTML = '<option value="" disabled selected hidden>Выберите категорию</option>';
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

     private async getOperation(): Promise<void> {
         const result: DefaultResponseType | OperationResponseType = await HttpUtils.request('/operations/' + this.id);

         if (result.error) {
             if ('redirect' in result) {
                 this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                 return;
             }
             return;
         }
         if (!('id' in result.response) || !('type' in result.response) || !('amount' in result.response) || !('date' in result.response) || !('comment' in result.response)) return;
         if (!result.response.id || !result.response.type || !result.response.amount || !result.response.date || !result.response.comment) {
             return;
         }

         this.showOperation(result.response as OperationType).then();
     }

     async showOperation(operation: OperationType): Promise<void> {
        if (operation) {
            if (this.typeInputElement) {
                (this.typeInputElement as HTMLInputElement).value = operation.type;
            }
            await this.getCategories().then();

            if (this.categoryInputElement) {
                if (operation.category) {
                    for (let i = 0; i < (this.categoryInputElement as HTMLSelectElement).options.length; i++) {
                        if ((this.categoryInputElement as HTMLSelectElement).options[i].innerText === operation.category) {
                            (this.categoryInputElement as HTMLSelectElement).value = (this.categoryInputElement as HTMLSelectElement).options[i].value;
                        }
                    }
                } else {
                    this.categoryInputElement.style.color = '#929ba2';
                }
            }
            if (this.sumInputElement) {
                (this.sumInputElement as HTMLInputElement).value = operation.amount.toString();
            }
            if (this.dateInputElement) {
                (this.dateInputElement as HTMLInputElement).value = operation.date;
            }
            if (this.commentInputElement) {
                (this.commentInputElement as HTMLInputElement).value = operation.comment;
            }
        }
     }

    private validateFields(): boolean {
        let isValid: boolean = true;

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

     private async saveChanges(): Promise<void> {
        if (this.validateFields()) {
            if (!this.typeInputElement || !this.sumInputElement || !this.dateInputElement || !this.commentInputElement || !this.categoryInputElement) return;
            const data = {
                type: (this.typeInputElement as HTMLSelectElement).value,
                amount: Number((this.sumInputElement as HTMLInputElement).value),
                date: (this.dateInputElement as HTMLInputElement).value,
                comment: (this.commentInputElement as HTMLInputElement).value,
                category_id: Number((this.categoryInputElement as HTMLSelectElement).value),
            }
            const result: DefaultResponseType | OperationResponseType = await HttpUtils.request('/operations/' + this.id, 'PUT', true, data);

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