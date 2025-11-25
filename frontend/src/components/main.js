export class Main {
    constructor() {
        this.loadCharts();
    }

    loadCharts() {
        let pieChartIncomeCanvas = $('#pie-chart-income').get(0).getContext('2d');
        let pieChartOutcomeCanvas = $('#pie-chart-outcome').get(0).getContext('2d');
        let pieData = {
            labels: [
                'Red',
                'Orange',
                'Yellow',
                'Green',
                'Blue',
            ],
            datasets: [
                {
                    data: [700,500,400,600,300],
                    backgroundColor : ['#DC3545', '#FD7E14', '#FFC107', '#20C997', '#0D6EFD'],
                }
            ]
        }
        let pieOptions = {
            maintainAspectRatio : false,
            responsive : true,
        }

        new Chart(pieChartIncomeCanvas, {
            type: 'pie',
            data: pieData,
            options: pieOptions
        });
        new Chart(pieChartOutcomeCanvas, {
            type: 'pie',
            data: pieData,
            options: pieOptions
        });
    }
}