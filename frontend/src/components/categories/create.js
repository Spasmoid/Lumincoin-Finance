import {HttpUtils} from "../../utils/http-utils";

export class Create {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.type = new URLSearchParams(window.location.search).get('type');

        this.init();
    }

    init() {
        this.typeInputElement = document.getElementById('type-select');
        this.typeInputElement.value = this.type;
        this.typeInputElement.addEventListener('change', () => {
            this.getCategories().then();
        });

        this.categoryInputElement = document.getElementById('category-select');
        this.categoryInputElement.addEventListener('change', () => {
            this.categoryInputElement.style.color = '#495057';
        });

        this.sumInputElement = document.getElementById('input-sum');
        this.dateInputElement = document.getElementById('input-date');
        this.commentInputElement = document.getElementById('input-comment');

        document.getElementById('create-button').addEventListener('click', this.createOperation.bind(this));

        this.getCategories().then();
    }

    async getCategories() {
        this.categoryInputElement.innerHTML = '<option value="" disabled selected hidden>Выберите категорию</option>';
        this.categoryInputElement.style.color = '#929ba2';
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

    validateFields() {
        let isValid = true;

        if (this.typeInputElement.value) {
            this.typeInputElement.classList.remove('is-invalid');
        } else {
            this.typeInputElement.classList.add('is-invalid');
            isValid = false;
        }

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

    async createOperation() {
        if (this.validateFields()) {
            const data = {
                type: this.typeInputElement.value,
                amount: Number(this.sumInputElement.value),
                date: this.dateInputElement.value,
                comment: this.commentInputElement.value,
                category_id: Number(this.categoryInputElement.value),
            }

            const result = await HttpUtils.request('/operations', 'POST', true, data);

            if (result.error || !result.response.id || !result.response.type || !result.response.amount || !result.response.date || !result.response.comment || !result.response.category) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            return this.openNewRoute('/list');
        }
    }
}