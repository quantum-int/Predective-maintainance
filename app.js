// Dashboard Application
class PredictiveMaintenanceDashboard {
    constructor() {
        this.data = {
            "summary": {
                "total_machines": 10,
                "total_alerts": 1242,
                "maintenance_events": 1210,
                "avg_efficiency": 91.4,
                "downtime_reduction": 49.1,
                "cost_savings": 36.8
            },
            "machines": [
                {
                    "machine_id": "Turbine-01",
                    "status": "Critical",
                    "temperature": 87.4,
                    "vibration": 2.156,
                    "pressure": 89.2,
                    "efficiency": 78.5,
                    "failure_probability": 0.877,
                    "operating_hours": 3156
                },
                {
                    "machine_id": "Turbine-02", 
                    "status": "Normal",
                    "temperature": 72.1,
                    "vibration": 0.845,
                    "pressure": 102.5,
                    "efficiency": 96.2,
                    "failure_probability": 0.007,
                    "operating_hours": 2234
                },
                {
                    "machine_id": "Turbine-03",
                    "status": "Normal", 
                    "temperature": 75.8,
                    "vibration": 1.023,
                    "pressure": 98.7,
                    "efficiency": 94.1,
                    "failure_probability": 0.012,
                    "operating_hours": 2456
                },
                {
                    "machine_id": "Turbine-04",
                    "status": "Warning",
                    "temperature": 81.2,
                    "vibration": 1.567,
                    "pressure": 95.1,
                    "efficiency": 89.3,
                    "failure_probability": 0.445,
                    "operating_hours": 2889
                },
                {
                    "machine_id": "Turbine-05",
                    "status": "Normal",
                    "temperature": 73.5,
                    "vibration": 0.923,
                    "pressure": 101.2,
                    "efficiency": 95.8,
                    "failure_probability": 0.023,
                    "operating_hours": 2123
                },
                {
                    "machine_id": "Turbine-06",
                    "status": "Normal",
                    "temperature": 74.2,
                    "vibration": 0.978,
                    "pressure": 100.6,
                    "efficiency": 95.1,
                    "failure_probability": 0.018,
                    "operating_hours": 1985
                },
                {
                    "machine_id": "Turbine-07",
                    "status": "Warning",
                    "temperature": 82.6,
                    "vibration": 1.432,
                    "pressure": 96.9,
                    "efficiency": 88.4,
                    "failure_probability": 0.391,
                    "operating_hours": 3011
                },
                {
                    "machine_id": "Turbine-08",
                    "status": "Normal",
                    "temperature": 71.9,
                    "vibration": 0.812,
                    "pressure": 103.3,
                    "efficiency": 96.7,
                    "failure_probability": 0.006,
                    "operating_hours": 1764
                },
                {
                    "machine_id": "Turbine-09",
                    "status": "Normal",
                    "temperature": 76.3,
                    "vibration": 1.051,
                    "pressure": 99.4,
                    "efficiency": 93.9,
                    "failure_probability": 0.021,
                    "operating_hours": 2544
                },
                {
                    "machine_id": "Turbine-10",
                    "status": "Warning",
                    "temperature": 79.8,
                    "vibration": 1.298,
                    "pressure": 97.5,
                    "efficiency": 90.2,
                    "failure_probability": 0.287,
                    "operating_hours": 2897
                }
            ],
            "charts": {},
            "feature_importance": [
                {"feature": "Efficiency", "importance": 29.9},
                {"feature": "Vibration", "importance": 26.7},
                {"feature": "Temperature", "importance": 15.5},
                {"feature": "Pressure", "importance": 10.1},
                {"feature": "Operating Hours", "importance": 8.7},
                {"feature": "Vibration Trend", "importance": 2.1},
                {"feature": "Machine Type", "importance": 2.0}
            ],
            "last_updated": "2025-09-29 16:22:35"
        };
        
        this.charts = {};
        this.currentTimeRange = '7d';
        this.currentMachineFilter = 'all';
        
        this.init();
    }

    init() {
        this.updateSummaryCards();
        this.renderMachineCards();
        this.populateAIInsights();
        this.setupEventListeners();
        this.buildSyntheticSeries();
        // Ensure loading overlay starts hidden
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay && !loadingOverlay.classList.contains('hidden')) {
            loadingOverlay.classList.add('hidden');
        }
        
        // Initialize charts after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.initializeCharts();
        }, 100);
        
        this.startRealTimeUpdates();
    }

    buildSyntheticSeries() {
        const now = new Date();
        const hoursBack = this.currentTimeRange === '24h' ? 24 : this.currentTimeRange === '30d' ? 24 * 30 : 24 * 7;
        const stepHours = 2;
        const points = Math.floor(hoursBack / stepHours) + 1;

        const timestamps = [];
        for (let i = points - 1; i >= 0; i--) {
            const d = new Date(now.getTime() - i * stepHours * 3600 * 1000);
            const ts = d.toISOString().slice(0, 16).replace('T', ' ');
            timestamps.push(ts);
        }

        this.data.charts = {};
        this.data.machines.forEach((machine) => {
            const baseTemp = machine.temperature;
            const baseVib = machine.vibration;
            const basePress = machine.pressure;
            const series = {
                timestamps: timestamps,
                temperature: [],
                vibration: [],
                pressure: [],
                efficiency: [],
                failure_probability: [],
                alerts: []
            };

            const alertBias = machine.status === 'Critical' ? 0.7 : machine.status === 'Warning' ? 0.35 : 0.05;
            for (let i = 0; i < points; i++) {
                const noise = (n) => (Math.random() - 0.5) * n;
                const temp = Math.max(60, Math.min(105, baseTemp + noise(4) + Math.sin(i / 6) * 2));
                const vib = Math.max(0.1, Math.min(3.0, baseVib + noise(0.15) + Math.sin(i / 10) * 0.05));
                const press = Math.max(85, Math.min(120, basePress + noise(2.5) + Math.cos(i / 12) * 1.5));

                const tempPenalty = Math.abs(temp - 75) * 0.2;
                const vibrationPenalty = Math.abs(vib - 1) * 10;
                const pressurePenalty = Math.abs(press - 100) * 0.1;
                const eff = Math.max(60, Math.min(100, 95 - tempPenalty - vibrationPenalty - pressurePenalty));
                const failProb = Math.max(0.001, Math.min(0.99, (100 - eff) / 100));

                series.temperature.push(Number(temp.toFixed(1)));
                series.vibration.push(Number(vib.toFixed(3)));
                series.pressure.push(Number(press.toFixed(1)));
                series.efficiency.push(Number(eff.toFixed(1)));
                series.failure_probability.push(Number(failProb.toFixed(3)));
                series.alerts.push(Math.random() < alertBias ? 1 : 0);
            }

            this.data.charts[machine.machine_id] = series;
        });
    }

    updateSummaryCards() {
        const summary = this.data.summary;
        document.getElementById('totalMachines').textContent = summary.total_machines;
        document.getElementById('activeAlerts').textContent = summary.total_alerts;
        document.getElementById('maintenanceEvents').textContent = summary.maintenance_events;
        document.getElementById('avgEfficiency').textContent = summary.avg_efficiency + '%';
        document.getElementById('downtimeReduction').textContent = summary.downtime_reduction + '%';
        document.getElementById('costSavings').textContent = summary.cost_savings + '%';
    }

    renderMachineCards() {
        const machinesGrid = document.getElementById('machinesGrid');
        if (!machinesGrid) return;
        
        machinesGrid.innerHTML = '';

        // Populate machine filter dynamically
        const machineFilterSelect = document.getElementById('machineFilter');
        if (machineFilterSelect && machineFilterSelect.options.length <= 1) {
            // preserve 'All Machines' at index 0
            this.data.machines.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.machine_id;
                opt.textContent = m.machine_id;
                machineFilterSelect.appendChild(opt);
            });
        }

        let machinesToRender = this.data.machines;
        if (this.currentMachineFilter !== 'all') {
            machinesToRender = this.data.machines.filter(m => m.machine_id === this.currentMachineFilter);
        }

        machinesToRender.forEach(machine => {
            const statusClass = `status-${machine.status.toLowerCase()}`;
            const failureRisk = machine.failure_probability > 0.7 ? 'high' : 
                               machine.failure_probability > 0.3 ? 'medium' : 'low';
            
            const card = document.createElement('div');
            card.className = 'machine-card';
            card.innerHTML = `
                <div class="machine-header">
                    <h3 class="machine-name">${machine.machine_id}</h3>
                    <span class="status-badge ${statusClass}">${machine.status}</span>
                </div>
                <div class="machine-metrics">
                    <div class="metric-item">
                        <span class="metric-label">Temperature</span>
                        <span class="metric-value">${machine.temperature.toFixed(1)}°F</span>
                    </div>
                    <div class="metric-item">
                        <span class="metric-label">Vibration</span>
                        <span class="metric-value">${machine.vibration.toFixed(3)}</span>
                    </div>
                    <div class="metric-item">
                        <span class="metric-label">Pressure</span>
                        <span class="metric-value">${machine.pressure.toFixed(1)} PSI</span>
                    </div>
                    <div class="metric-item">
                        <span class="metric-label">Efficiency</span>
                        <span class="metric-value">${machine.efficiency.toFixed(1)}%</span>
                    </div>
                    <div class="metric-item">
                        <span class="metric-label">Operating Hours</span>
                        <span class="metric-value">${machine.operating_hours}h</span>
                    </div>
                    <div class="failure-prob ${failureRisk}">
                        <div class="metric-label">Failure Probability</div>
                        <div class="metric-value">${(machine.failure_probability * 100).toFixed(1)}%</div>
                    </div>
                </div>
            `;
            machinesGrid.appendChild(card);
        });
    }

    initializeCharts() {
        // Check if Chart.js is loaded
        if (typeof Chart === 'undefined') {
            console.error('Chart.js not loaded');
            return;
        }

        try {
            this.createTemperatureChart();
            this.createFailureProbabilityChart();
            this.createEfficiencyChart();
            this.createFeatureImportanceChart();
            this.createPressureChart();
            this.createVibrationChart();
            this.createAlertsChart();
            this.createOperatingHoursChart();
        } catch (error) {
            console.error('Error initializing charts:', error);
        }
    }

    createTemperatureChart() {
        const canvas = document.getElementById('temperatureChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        const datasets = Object.keys(this.data.charts).map((machineId, index) => {
            const colors = ['#1FB8CD', '#FFC185', '#B4413C'];
            const chartData = this.data.charts[machineId];
            
            return {
                label: machineId,
                data: chartData.temperature,
                borderColor: colors[index % colors.length],
                backgroundColor: colors[index % colors.length] + '20',
                tension: 0.4,
                pointBackgroundColor: chartData.alerts.map((alert, i) => 
                    alert === 1 ? '#DC2626' : colors[index % colors.length]
                ),
                pointRadius: chartData.alerts.map(alert => alert === 1 ? 6 : 3)
            };
        });

        // Destroy existing chart if it exists
        if (this.charts.temperature) {
            this.charts.temperature.destroy();
        }

        this.charts.temperature = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.data.charts[Object.keys(this.data.charts)[0]].timestamps.map(ts => {
                    const safeTs = ts.replace(' ', 'T');
                    const date = new Date(safeTs);
                    return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                           date.getHours().toString().padStart(2, '0') + ':' + 
                           date.getMinutes().toString().padStart(2, '0');
                }),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: 'Temperature (°F)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    createFailureProbabilityChart() {
        const canvas = document.getElementById('failureProbabilityChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        const datasets = Object.keys(this.data.charts).map((machineId, index) => {
            const colors = ['#1FB8CD', '#FFC185', '#B4413C'];
            const chartData = this.data.charts[machineId];
            
            return {
                label: machineId,
                data: chartData.failure_probability,
                borderColor: colors[index % colors.length],
                backgroundColor: colors[index % colors.length] + '40',
                fill: true,
                tension: 0.4
            };
        });

        // Destroy existing chart if it exists
        if (this.charts.failureProbability) {
            this.charts.failureProbability.destroy();
        }

        this.charts.failureProbability = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.data.charts[Object.keys(this.data.charts)[0]].timestamps.map(ts => {
                    const safeTs = ts.replace(' ', 'T');
                    const date = new Date(safeTs);
                    return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                           date.getHours().toString().padStart(2, '0') + ':' + 
                           date.getMinutes().toString().padStart(2, '0');
                }),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        title: {
                            display: true,
                            text: 'Failure Probability'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                }
            }
        });
    }

    createEfficiencyChart() {
        const canvas = document.getElementById('efficiencyChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.charts.efficiency) {
            this.charts.efficiency.destroy();
        }

        this.charts.efficiency = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.data.machines.map(m => m.machine_id),
                datasets: [{
                    label: 'Current Efficiency',
                    data: this.data.machines.map(m => m.efficiency),
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Efficiency (%)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Machine ID'
                        }
                    }
                }
            }
        });
    }

    createFeatureImportanceChart() {
        const canvas = document.getElementById('featureImportanceChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.charts.featureImportance) {
            this.charts.featureImportance.destroy();
        }

        this.charts.featureImportance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.data.feature_importance.map(f => f.feature),
                datasets: [{
                    label: 'Importance (%)',
                    data: this.data.feature_importance.map(f => f.importance),
                    backgroundColor: '#1FB8CD',
                    borderColor: '#1FB8CD',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Importance (%)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Features'
                        }
                    }
                }
            }
        });
    }

    createPressureChart() {
        const canvas = document.getElementById('pressureChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const colors = ['#5D878F', '#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5'];
        const datasets = Object.keys(this.data.charts).map((machineId, index) => ({
            label: machineId,
            data: this.data.charts[machineId].pressure,
            borderColor: colors[index % colors.length],
            backgroundColor: colors[index % colors.length] + '20',
            tension: 0.3
        }));
        const labels = this.data.charts[Object.keys(this.data.charts)[0]].timestamps.map(ts => {
            const safeTs = ts.replace(' ', 'T');
            const date = new Date(safeTs);
            return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                   date.getHours().toString().padStart(2, '0') + ':' + 
                   date.getMinutes().toString().padStart(2, '0');
        });
        if (this.charts.pressure) this.charts.pressure.destroy();
        this.charts.pressure = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { title: { display: true, text: 'Pressure (PSI)'} }, x: { title: { display: true, text: 'Time'} } } }
        });
    }

    createVibrationChart() {
        const canvas = document.getElementById('vibrationChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const colors = ['#5D878F', '#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5'];
        const datasets = Object.keys(this.data.charts).map((machineId, index) => ({
            label: machineId,
            data: this.data.charts[machineId].vibration,
            borderColor: colors[index % colors.length],
            backgroundColor: colors[index % colors.length] + '20',
            tension: 0.3
        }));
        const labels = this.data.charts[Object.keys(this.data.charts)[0]].timestamps.map(ts => {
            const safeTs = ts.replace(' ', 'T');
            const date = new Date(safeTs);
            return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                   date.getHours().toString().padStart(2, '0') + ':' + 
                   date.getMinutes().toString().padStart(2, '0');
        });
        if (this.charts.vibration) this.charts.vibration.destroy();
        this.charts.vibration = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { title: { display: true, text: 'Vibration (g)'} }, x: { title: { display: true, text: 'Time'} } } }
        });
    }

    createAlertsChart() {
        const canvas = document.getElementById('alertsChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const labels = this.data.charts[Object.keys(this.data.charts)[0]].timestamps.map(ts => {
            const safeTs = ts.replace(' ', 'T');
            const date = new Date(safeTs);
            return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                   date.getHours().toString().padStart(2, '0') + ':' + 
                   date.getMinutes().toString().padStart(2, '0');
        });
        const totals = labels.map((_, i) => Object.values(this.data.charts).reduce((sum, m) => sum + (m.alerts[i] || 0), 0));
        if (this.charts.alerts) this.charts.alerts.destroy();
        this.charts.alerts = new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets: [{ label: 'Alerts Triggered', data: totals, backgroundColor: '#DC2626' }] },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, title: { display: true, text: 'Alerts'} }, x: { title: { display: true, text: 'Time'} } },
                plugins: { legend: { display: false } } }
        });
    }

    createOperatingHoursChart() {
        const canvas = document.getElementById('operatingHoursChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (this.charts.operatingHours) this.charts.operatingHours.destroy();
        this.charts.operatingHours = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.data.machines.map(m => m.machine_id),
                datasets: [{ label: 'Operating Hours', data: this.data.machines.map(m => m.operating_hours), backgroundColor: '#5D878F' }]
            },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, title: { display: true, text: 'Hours'} }, x: { title: { display: true, text: 'Machine ID'} } },
                plugins: { legend: { display: false } } }
        });
    }

    populateAIInsights() {
        // Recent Predictions
        const predictionsContainer = document.getElementById('recentPredictions');
        if (!predictionsContainer) return;
        
        predictionsContainer.innerHTML = '';
        
        const predictions = [
            { machine: 'Turbine-01', risk: 'High', message: 'Critical failure probability detected (87.7%)' },
            { machine: 'Turbine-04', risk: 'Medium', message: 'Increased vibration levels observed (44.5%)' },
            { machine: 'Turbine-02', risk: 'Low', message: 'All parameters within normal range (0.7%)' }
        ];

        predictions.forEach(pred => {
            const item = document.createElement('div');
            item.className = `prediction-item ${pred.risk.toLowerCase()}-risk`;
            item.innerHTML = `<strong>${pred.machine}:</strong> ${pred.message}`;
            predictionsContainer.appendChild(item);
        });

        // Maintenance Recommendations
        const recommendationsContainer = document.getElementById('maintenanceRecommendations');
        if (!recommendationsContainer) return;
        
        recommendationsContainer.innerHTML = '';
        
        const recommendations = [
            'Schedule immediate inspection for Turbine-01 - Critical failure risk',
            'Replace vibration dampener on Turbine-04 within 48 hours',
            'Routine maintenance for Turbine-02, Turbine-03, Turbine-05 next week',
            'Order replacement parts for high-wear components'
        ];

        recommendations.forEach(rec => {
            const item = document.createElement('div');
            item.className = 'recommendation-item';
            item.textContent = rec;
            recommendationsContainer.appendChild(item);
        });
    }

    setupEventListeners() {
        // Time range selector
        const timeRangeSelect = document.getElementById('timeRange');
        if (timeRangeSelect) {
            timeRangeSelect.addEventListener('change', (e) => {
                this.currentTimeRange = e.target.value;
                this.buildSyntheticSeries();
                this.initializeCharts();
            });
        }

        // Machine filter
        const machineFilterSelect = document.getElementById('machineFilter');
        if (machineFilterSelect) {
            machineFilterSelect.addEventListener('change', (e) => {
                this.currentMachineFilter = e.target.value;
                this.renderMachineCards();
            });
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.refreshData();
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }
    }

    updateChartsForTimeRange() {
        // Simulate different data ranges
        console.log(`Updating charts for time range: ${this.currentTimeRange}`);
        
        // For demo purposes, we'll just refresh the existing charts
        // In a real application, this would fetch different data from the server
        this.initializeCharts();
    }

    refreshData() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('hidden');
        }

        // Simulate data refresh
        setTimeout(() => {
            // Add small random variations to simulate real-time updates
            this.data.machines.forEach(machine => {
                machine.temperature += (Math.random() - 0.5) * 2;
                machine.vibration += (Math.random() - 0.5) * 0.1;
                machine.pressure += (Math.random() - 0.5) * 5;
                
                // Ensure values stay in realistic ranges
                machine.temperature = Math.max(60, Math.min(100, machine.temperature));
                machine.vibration = Math.max(0.1, Math.min(3.0, machine.vibration));
                machine.pressure = Math.max(80, Math.min(120, machine.pressure));
                
                // Update efficiency based on other parameters
                const baseEfficiency = 95;
                const tempPenalty = Math.abs(machine.temperature - 75) * 0.2;
                const vibrationPenalty = Math.abs(machine.vibration - 1) * 10;
                const pressurePenalty = Math.abs(machine.pressure - 100) * 0.1;
                
                machine.efficiency = Math.max(60, Math.min(100, 
                    baseEfficiency - tempPenalty - vibrationPenalty - pressurePenalty));
                
                // Update failure probability based on efficiency
                const failureBase = (100 - machine.efficiency) / 100;
                machine.failure_probability = Math.max(0.001, Math.min(0.99, failureBase));
            });

            this.updateSummaryCards();
            this.renderMachineCards();
            this.updateChartData();
        }, 1500);

        // Fail-safe to hide overlay even if something goes wrong
        setTimeout(() => {
            if (loadingOverlay && !loadingOverlay.classList.contains('hidden')) {
                loadingOverlay.classList.add('hidden');
            }
        }, 1600);
    }

    updateChartData() {
        // Update efficiency chart with new data
        if (this.charts.efficiency && this.charts.efficiency.data) {
            this.charts.efficiency.data.datasets[0].data = this.data.machines.map(m => m.efficiency);
            this.charts.efficiency.update();
        }

        // Update time-series charts
        const firstKey = Object.keys(this.data.charts)[0];
        if (!firstKey) return;
        const labels = this.data.charts[firstKey].timestamps.map(ts => {
            const safeTs = ts.replace(' ', 'T');
            const date = new Date(safeTs);
            return date.getMonth() + 1 + '/' + date.getDate() + ' ' + 
                   date.getHours().toString().padStart(2, '0') + ':' + 
                   date.getMinutes().toString().padStart(2, '0');
        });

        const updateMulti = (chartRef, key) => {
            if (!chartRef) return;
            chartRef.data.labels = labels;
            chartRef.data.datasets.forEach(ds => {
                const id = ds.label;
                ds.data = this.data.charts[id][key];
            });
            chartRef.update();
        };

        updateMulti(this.charts.temperature, 'temperature');
        updateMulti(this.charts.failureProbability, 'failure_probability');
        updateMulti(this.charts.pressure, 'pressure');
        updateMulti(this.charts.vibration, 'vibration');
        updateMulti(this.charts.alerts, 'alerts');
    }

    exportData() {
        const dataToExport = {
            summary: this.data.summary,
            machines: this.data.machines,
            timestamp: new Date().toISOString()
        };

        const dataStr = JSON.stringify(dataToExport, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `maintenance-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    startRealTimeUpdates() {
        // Simulate real-time updates every 30 seconds
        setInterval(() => {
            this.simulateRealTimeData();
        }, 30000);
    }

    simulateRealTimeData() {
        // Add small random variations to simulate sensors
        this.data.machines.forEach(machine => {
            const tempVariation = (Math.random() - 0.5) * 1;
            const vibrationVariation = (Math.random() - 0.5) * 0.05;
            const pressureVariation = (Math.random() - 0.5) * 2;
            
            machine.temperature = Math.round((machine.temperature + tempVariation) * 10) / 10;
            machine.vibration = Math.round((machine.vibration + vibrationVariation) * 1000) / 1000;
            machine.pressure = Math.round((machine.pressure + pressureVariation) * 10) / 10;
            
            // Recalculate efficiency based on other factors
            const avgTemp = 75;
            const avgVibration = 1.0;
            const avgPressure = 100;
            
            const tempFactor = 1 - Math.abs(machine.temperature - avgTemp) / avgTemp * 0.2;
            const vibrationFactor = 1 - Math.abs(machine.vibration - avgVibration) / avgVibration * 0.3;
            const pressureFactor = 1 - Math.abs(machine.pressure - avgPressure) / avgPressure * 0.1;
            
            machine.efficiency = Math.round(Math.max(60, Math.min(100, 
                (tempFactor + vibrationFactor + pressureFactor) / 3 * 100)) * 10) / 10;
        });

        // Update displays without showing loading overlay
        this.renderMachineCards();
        this.buildSyntheticSeries();
        this.updateChartData();
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PredictiveMaintenanceDashboard();
});