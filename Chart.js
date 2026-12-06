let datasetPenjualan = [
    { id: 101, kategori: "Elektronik", terjual: 2150, pendapatan: 625000000 },
    { id: 102, kategori: "Fashion", terjual: 3420, pendapatan: 375000000 },
    { id: 103, kategori: "Makanan & Minuman", terjual: 1862, pendapatan: 907500000 },
    { id: 104, kategori: "Kesehatan", terjual: 1000, pendapatan: 62500000 }
];

let barChartInstance = null;
let doughnutChartInstance = null;
let lineChartInstance = null;

const CHART_COLORS = {
    primary: "#0d6efd",
    success: "#198754",
    warning: "#ffc107",
    danger: "#dc3545",
    info: "#0dcaf0",
    purple: "#6f42c1"
};

const CHART_PALETTE = [
    CHART_COLORS.primary,
    CHART_COLORS.success,
    CHART_COLORS.warning,
    CHART_COLORS.danger,
    CHART_COLORS.info,
    CHART_COLORS.purple
];

const CHART_DEFAULTS = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: "top",
            labels: {
                usePointStyle: true,
                pointStyle: "circle",
                color: "#495057",
                font: { size: 12, weight: "500" },
                padding: 14
            }
        },
        tooltip: {
            backgroundColor: "rgba(33, 37, 41, 0.92)",
            titleColor: "#ffffff",
            bodyColor: "#e9ecef",
            padding: 12,
            cornerRadius: 8,
            boxPadding: 6,
            titleFont: { size: 13, weight: "600" },
            bodyFont: { size: 12 }
        }
    }
};

const formPenjualan = document.getElementById("form-penjualan");
const inputKategori = document.getElementById("kategori");
const inputJumlah = document.getElementById("jumlah");
const inputPendapatan = document.getElementById("pendapatan");
const inputSearch = document.getElementById("input-search");
const tabelBody = document.getElementById("tabel-body");
const kpiPendapatan = document.getElementById("kpi-pendapatan");
const kpiPesanan = document.getElementById("kpi-pesanan");
const kpiRataRata = document.getElementById("kpi-rata-rata");

function formatRupiah(nilai) {
    return "Rp " + nilai.toLocaleString("id-ID");
}

function formatRupiahSingkat(nilai) {
    if (nilai >= 1_000_000_000) {
        return "Rp " + (nilai / 1_000_000_000).toFixed(1).replace(".0", "") + " M";
    }
    if (nilai >= 1_000_000) {
        return "Rp " + (nilai / 1_000_000).toFixed(0) + " Jt";
    }
    if (nilai >= 1_000) {
        return "Rp " + (nilai / 1_000).toFixed(0) + " Rb";
    }
    return "Rp " + nilai;
}

function renderTabelAndKPI(data) {
    const totalPendapatan = data.reduce((total, item) => total + item.pendapatan, 0);
    const totalPesanan = data.reduce((total, item) => total + item.terjual, 0);
    const rataRata = totalPesanan > 0 ? Math.round(totalPendapatan / totalPesanan) : 0;

    kpiPendapatan.textContent = formatRupiah(totalPendapatan);
    kpiPesanan.textContent = totalPesanan.toLocaleString("id-ID");
    kpiRataRata.textContent = formatRupiah(rataRata);

    if (data.length === 0) {
        tabelBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    Tidak ada data yang ditemukan
                </td>
            </tr>`;
        return;
    }

    tabelBody.innerHTML = data.map((item, index) => {
        const kontribusi = totalPendapatan > 0
            ? ((item.pendapatan / totalPendapatan) * 100).toFixed(1)
            : "0";

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.kategori}</td>
                <td>${item.terjual.toLocaleString("id-ID")}</td>
                <td>${formatRupiah(item.pendapatan)}</td>
                <td>${kontribusi}%</td>
                <td>
                    <button class="btn btn-sm btn-outline-danger" type="button"
                        data-delete-id="${item.id}" title="Hapus data">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }).join("");
}

function setChartEmptyState(canvasId, isEmpty) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const wrapper = canvas.parentElement;
    let overlay = wrapper.querySelector(".chart-empty-overlay");

    if (isEmpty && !overlay) {
        overlay = document.createElement("div");
        overlay.className =
            "chart-empty-overlay d-flex flex-column align-items-center justify-content-center text-muted";
        overlay.style.cssText =
            "position:absolute;inset:0;background:rgba(255,255,255,0.85);border-radius:6px;font-size:13px;pointer-events:none;";
        overlay.innerHTML =
            '<i class="bi bi-inbox fs-3 mb-1"></i><span>Tidak ada data untuk ditampilkan</span>';
        wrapper.appendChild(overlay);
    } else if (!isEmpty && overlay) {
        overlay.remove();
    }
}

function renderBarChart(data) {
    const canvas = document.getElementById("barChart");
    if (!canvas) return;

    const labels = data.map(item => item.kategori);
    const dataPendapatan = data.map(item => item.pendapatan);
    setChartEmptyState("barChart", data.length === 0);

    if (barChartInstance) {
        barChartInstance.data.labels = labels;
        barChartInstance.data.datasets[0].data = dataPendapatan;
        barChartInstance.update();
        return;
    }

    barChartInstance = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Pendapatan",
                data: dataPendapatan,
                backgroundColor: CHART_COLORS.primary,
                hoverBackgroundColor: "#0b5ed7",
                borderRadius: 6,
                borderSkipped: false,
                maxBarThickness: 60
            }]
        },
        options: {
            ...CHART_DEFAULTS,
            plugins: {
                ...CHART_DEFAULTS.plugins,
                legend: { display: false },
                tooltip: {
                    ...CHART_DEFAULTS.plugins.tooltip,
                    callbacks: {
                        label: ctx => "Pendapatan: " + formatRupiah(ctx.parsed.y)
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => formatRupiahSingkat(value),
                        color: "#6c757d",
                        font: { size: 11 }
                    },
                    grid: { color: "rgba(0,0,0,0.05)", drawBorder: false }
                },
                x: {
                    ticks: { color: "#495057", font: { size: 11 } },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderDoughnutChart(data) {
    const canvas = document.getElementById("doughnutChart");
    if (!canvas) return;

    const labels = data.map(item => item.kategori);
    const dataVolume = data.map(item => item.terjual);
    setChartEmptyState("doughnutChart", data.length === 0);

    if (doughnutChartInstance) {
        doughnutChartInstance.data.labels = labels;
        doughnutChartInstance.data.datasets[0].data = dataVolume;
        doughnutChartInstance.data.datasets[0].backgroundColor =
            CHART_PALETTE.slice(0, labels.length);
        doughnutChartInstance.update();
        return;
    }

    doughnutChartInstance = new Chart(canvas.getContext("2d"), {
        type: "doughnut",
        data: {
            labels,
            datasets: [{
                data: dataVolume,
                backgroundColor: CHART_PALETTE.slice(0, labels.length),
                borderColor: "#ffffff",
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            ...CHART_DEFAULTS,
            cutout: "62%",
            plugins: {
                ...CHART_DEFAULTS.plugins,
                legend: {
                    ...CHART_DEFAULTS.plugins.legend,
                    position: "bottom",
                    labels: {
                        ...CHART_DEFAULTS.plugins.legend.labels,
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    ...CHART_DEFAULTS.plugins.tooltip,
                    callbacks: {
                        label: ctx => {
                            const total = ctx.dataset.data.reduce((total, value) => total + value, 0);
                            const persen = total > 0
                                ? ((ctx.parsed / total) * 100).toFixed(1)
                                : "0";
                            return `${ctx.label}: ${ctx.parsed.toLocaleString("id-ID")} unit (${persen}%)`;
                        }
                    }
                }
            }
        }
    });
}

function renderLineChart(data) {
    const canvas = document.getElementById("lineChart");
    if (!canvas) return;

    const labels = data.map(item => item.kategori);
    const pendapatan = data.map(item => item.pendapatan);
    const volume = data.map(item => item.terjual);
    setChartEmptyState("lineChart", data.length === 0);

    if (lineChartInstance) {
        lineChartInstance.data.labels = labels;
        lineChartInstance.data.datasets[0].data = pendapatan;
        lineChartInstance.data.datasets[1].data = volume;
        lineChartInstance.update();
        return;
    }

    lineChartInstance = new Chart(canvas.getContext("2d"), {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: "Pendapatan (Rp)",
                    data: pendapatan,
                    yAxisID: "y-pendapatan",
                    borderColor: CHART_COLORS.primary,
                    backgroundColor: "rgba(13, 110, 253, 0.10)",
                    borderWidth: 2.5,
                    tension: 0.35,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: "#ffffff",
                    pointBorderColor: CHART_COLORS.primary,
                    pointBorderWidth: 2
                },
                {
                    label: "Volume (Unit)",
                    data: volume,
                    yAxisID: "y-volume",
                    borderColor: CHART_COLORS.success,
                    backgroundColor: "transparent",
                    borderWidth: 2.5,
                    borderDash: [6, 4],
                    tension: 0.35,
                    fill: false,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: "#ffffff",
                    pointBorderColor: CHART_COLORS.success,
                    pointBorderWidth: 2
                }
            ]
        },
        options: {
            ...CHART_DEFAULTS,
            interaction: { mode: "index", intersect: false },
            plugins: {
                ...CHART_DEFAULTS.plugins,
                tooltip: {
                    ...CHART_DEFAULTS.plugins.tooltip,
                    callbacks: {
                        label: ctx => {
                            if (ctx.datasetIndex === 0) {
                                return ctx.dataset.label + ": " + formatRupiah(ctx.parsed.y);
                            }
                            return ctx.dataset.label + ": " +
                                ctx.parsed.y.toLocaleString("id-ID") + " unit";
                        }
                    }
                }
            },
            scales: {
                "y-pendapatan": {
                    position: "left",
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Pendapatan (Rp)",
                        color: CHART_COLORS.primary,
                        font: { size: 11, weight: "600" }
                    },
                    ticks: {
                        callback: value => formatRupiahSingkat(value),
                        color: "#6c757d",
                        font: { size: 11 }
                    },
                    grid: { color: "rgba(0,0,0,0.05)", drawBorder: false }
                },
                "y-volume": {
                    position: "right",
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Volume (Unit)",
                        color: CHART_COLORS.success,
                        font: { size: 11, weight: "600" }
                    },
                    ticks: {
                        callback: value => value.toLocaleString("id-ID"),
                        color: "#6c757d",
                        font: { size: 11 }
                    },
                    grid: { drawOnChartArea: false }
                },
                x: {
                    ticks: { color: "#495057", font: { size: 11 } },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderCharts(data) {
    renderBarChart(data);
    renderDoughnutChart(data);
    renderLineChart(data);
}

function updateDashboard() {
    const keyword = inputSearch.value.toLowerCase().trim();
    const filteredData = datasetPenjualan.filter(item =>
        item.kategori.toLowerCase().includes(keyword)
    );

    renderTabelAndKPI(filteredData);
    renderCharts(filteredData);
}

formPenjualan.addEventListener("submit", event => {
    event.preventDefault();

    const kategori = inputKategori.value.trim();
    const terjual = Number(inputJumlah.value);
    const pendapatan = Number(inputPendapatan.value);

    if (!kategori || terjual <= 0 || pendapatan < 0) return;

    const idBaru = datasetPenjualan.length > 0
        ? Math.max(...datasetPenjualan.map(item => item.id)) + 1
        : 1;

    datasetPenjualan.push({ id: idBaru, kategori, terjual, pendapatan });
    formPenjualan.reset();
    inputSearch.value = "";
    updateDashboard();
});

inputSearch.addEventListener("input", updateDashboard);

tabelBody.addEventListener("click", event => {
    const tombolHapus = event.target.closest("[data-delete-id]");
    if (!tombolHapus) return;

    const id = Number(tombolHapus.dataset.deleteId);
    datasetPenjualan = datasetPenjualan.filter(item => item.id !== id);
    updateDashboard();
});

updateDashboard();
