import {HttpUtils} from "../../utils/http-utils";

export class Edit {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            return this.openNewRoute('/');
        }

        this.init();
    }
     init() {
         this.typeInputElement = document.getElementById('type-select');
         this.categoryInputElement = document.getElementById('category-select');
         this.categoryInputElement.addEventListener('change', () => {
             this.categoryInputElement.style.color = '#495057';
         });
         this.sumInputElement = document.getElementById('input-sum');
         this.dateInputElement = document.getElementById('input-date');
         this.commentInputElement = document.getElementById('input-comment');

         document.getElementById('save-button').addEventListener('click', this.saveChanges.bind(this));

         this.getOperation().then();
     }

    async getCategories() {
        this.categoryInputElement.innerHTML = '<option value="" disabled selected hidden>Выберите категорию</option>';
        let categories = null;

        if (this.typeInputElement.value && this.typeInputElement.value === 'income') {
            const result = await HttpUtils.request('/categories/income');
            if (result.error || result.response.length < 1) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            categories = result.response;
        } else if (this.typeInputElement.value && this.typeInputElement.value === 'expense') {
            const result = await HttpUtils.request('/categories/expense');
            if (result.error || result.response.length < 1) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            categories = result.response;
        }

        if (categories) {
            for (let i = 0; i < categories.length; i++) {
                const optionElement = document.createElement('option');
                optionElement.value = categories[i].id;
                optionElement.innerText = categories[i].title;
                this.categoryInputElement.appendChild(optionElement);
            }
        }
    }

     async getOperation() {
         const result = await HttpUtils.request('/operations/' + this.id);

         if (result.error || !result.response.id || !result.response.type || !result.response.amount || !result.response.date || !result.response.comment) {
             alert(result.response.message);
             return result.redirect ? this.openNewRoute(result.redirect) : null;
         }

         this.showOperation(result.response).then();
     }

     async showOperation(operation) {
        if (operation) {
            this.typeInputElement.value = operation.type;
            await this.getCategories().then();

            if (operation.category) {
                for (let i = 0; i < this.categoryInputElement.options.length; i++) {
                    if (this.categoryInputElement.options[i].innerText === operation.category) {
                        this.categoryInputElement.value = this.categoryInputElement.options[i].value;
                    }
                }
            } else {
                this.categoryInputElement.style.color = '#929ba2';
            }

            this.sumInputElement.value = operation.amount;
            this.dateInputElement.value = operation.date;
            this.commentInputElement.value = operation.comment;
        }
     }

    validateFields() {
        let isValid = true;

        if (this.categoryInputElement.value) {
            this.categoryInputElement.classList.remove('is-invalid');
        } else {
            this.categoryInputElement.classList.add('is-invalid');
            isValid = false;
        }

        if (this.sumInputElement.value && this.sumInputElement.value >= 0) {
            this.sumInputElement.classList.remove('is-invalid');
        } else {
            this.sumInputElement.classList.add('is-invalid');
            isValid = false;
        }

        if (this.dateInputElement.value) {
            this.dateInputElement.classList.remove('is-invalid');
        } else {
            this.dateInputElement.classList.add('is-invalid');
            isValid = false;
        }

        if (this.commentInputElement.value) {
            this.commentInputElement.classList.remove('is-invalid');
        } else {
            this.commentInputElement.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

     async saveChanges() {
        if (this.validateFields()) {
            const data = {
                type: this.typeInputElement.value,
                amount: Number(this.sumInputElement.value),
                date: this.dateInputElement.value,
                comment: this.commentInputElement.value,
                category_id: Number(this.categoryInputElement.value),
            }

            const result = await HttpUtils.request('/operations/' + this.id, 'PUT', true, data);

            if (result.error || !result.response.id || !result.response.type || !result.response.amount || !result.response.date || !result.response.comment || !result.response.category) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            return this.openNewRoute('/list');
        }
     }
}