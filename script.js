const API_URL = "http://localhost:3000/reports";

const scamForm = document.getElementById("scamForm");
const reportsContainer = document.getElementById("reportsContainer");
const searchInput = document.getElementById("searchInput");

const totalReportsElement =
    document.getElementById("totalReports");

const totalAmountElement =
    document.getElementById("totalAmount");

const highRiskElement =
    document.getElementById("highRiskReports");

const criticalReportsElement =
    document.getElementById("criticalReports");

let reports = [];


// ========================================
// GET REPORTS
// ========================================

async function getReports() {

    try {

        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
            throw new Error("Could not load reports");
        }

        reports = data;

        displayReports(reports);
        updateDashboard();

    } catch (error) {

        console.error(error);

        reportsContainer.innerHTML = `
            <p class="empty-message">
                Unable to connect to Scam Shield server.
            </p>
        `;
    }
}


// ========================================
// UPDATE DASHBOARD
// ========================================

function updateDashboard() {

    // Total reports

    totalReportsElement.textContent =
        reports.length;


    // Total money involved

    let totalAmount = 0;

    reports.forEach(report => {

        totalAmount += Number(report.amount);

    });


    totalAmountElement.textContent =
        "₹" + totalAmount.toLocaleString("en-IN");


    // High risk reports

    const highRiskReports =
        reports.filter(report =>
            report.risk === "HIGH" ||
            report.risk === "CRITICAL"
        );


    highRiskElement.textContent =
        highRiskReports.length;


    // Critical reports

    const criticalReports =
        reports.filter(report =>
            report.risk === "CRITICAL"
        );


    criticalReportsElement.textContent =
        criticalReports.length;
}


// ========================================
// DISPLAY REPORTS
// ========================================

function displayReports(reportList) {

    reportsContainer.innerHTML = "";


    if (reportList.length === 0) {

        reportsContainer.innerHTML = `
            <p class="empty-message">
                No reports submitted yet.
            </p>
        `;

        return;
    }


    reportList.forEach(report => {

        const card =
            document.createElement("div");

        card.className = "report-card";


        const reasons =
            report.riskReasons || [];


        const reasonList =
            reasons.map(reason => {

                return `<li>${reason}</li>`;

            }).join("");


        let riskClass = "risk-low";


        if (report.risk === "MEDIUM") {
            riskClass = "risk-medium";
        }

        if (report.risk === "HIGH") {
            riskClass = "risk-high";
        }

        if (report.risk === "CRITICAL") {
            riskClass = "risk-critical";
        }


        card.innerHTML = `

            <div class="report-content">

                <h3>
                    Scam Report #${report.id}
                </h3>


                <p>
                    <strong>Type:</strong>
                    ${report.type}
                </p>


                <p>
                    <strong>Amount:</strong>
                    ₹${Number(report.amount)
                        .toLocaleString("en-IN")}
                </p>


                <p>
                    <strong>Date:</strong>
                    ${report.date}
                </p>


                <p>
                    <strong>Risk Score:</strong>
                    ${report.riskScore}/100
                </p>


                <p>
                    <strong>Risk:</strong>

                    <span class="${riskClass}">
                        ${report.risk}
                    </span>

                </p>


                <div class="status-row">

                    <strong>
                        Status:
                    </strong>


                    <select
                        onchange="
                            changeStatus(
                                ${report.id},
                                this.value
                            )
                        "
                    >

                        <option
                            value="Reported"
                            ${report.status === "Reported"
                                ? "selected"
                                : ""}
                        >
                            Reported
                        </option>


                        <option
                            value="Under Review"
                            ${report.status === "Under Review"
                                ? "selected"
                                : ""}
                        >
                            Under Review
                        </option>


                        <option
                            value="Investigating"
                            ${report.status === "Investigating"
                                ? "selected"
                                : ""}
                        >
                            Investigating
                        </option>


                        <option
                            value="Resolved"
                            ${report.status === "Resolved"
                                ? "selected"
                                : ""}
                        >
                            Resolved
                        </option>

                    </select>

                </div>


                <div class="risk-explanation">

                    <strong>
                        Why this risk level?
                    </strong>

                    <ul>
                        ${reasonList}
                    </ul>

                </div>

            </div>


            <div class="report-actions">

                <button
                    class="view-btn"
                    onclick="
                        viewReport(${report.id})
                    "
                >
                    View Details
                </button>


                <button
                    class="delete-btn"
                    onclick="
                        deleteReport(${report.id})
                    "
                >
                    Delete
                </button>

            </div>

        `;


        reportsContainer.appendChild(card);

    });
}


// ========================================
// SUBMIT REPORT
// ========================================

scamForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        const name =
            document.getElementById("name")
                .value.trim();


        const phone =
            document.getElementById("phone")
                .value.trim();


        const amount =
            Number(
                document.getElementById("amount")
                    .value
            );


        const type =
            document.getElementById("type")
                .value;


        const date =
            document.getElementById("date")
                .value;


        const transactionId =
            document.getElementById("transactionId")
                .value.trim();


        const description =
            document.getElementById("description")
                .value.trim();


        // VALIDATION

        if (name === "") {

            alert(
                "Please enter your name."
            );

            return;
        }


        if (!/^[0-9]{10}$/.test(phone)) {

            alert(
                "Enter a valid 10-digit phone number."
            );

            return;
        }


        if (amount <= 0) {

            alert(
                "Enter a valid amount."
            );

            return;
        }


        if (type === "") {

            alert(
                "Please select a scam type."
            );

            return;
        }


        if (date === "") {

            alert(
                "Please select the incident date."
            );

            return;
        }


        if (description === "") {

            alert(
                "Please describe what happened."
            );

            return;
        }


        const reportData = {

            name,
            phone,
            amount,
            type,
            date,
            transactionId,
            description

        };


        try {

            const response =
                await fetch(API_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            reportData
                        )

                });


            const data =
                await response.json();


            if (!response.ok) {

                alert(
                    data.message
                );

                return;
            }


            alert(

                "Report submitted successfully!\n\n" +

                "Risk Level: " +
                data.report.risk +

                "\nRisk Score: " +
                data.report.riskScore +
                "/100"

            );


            scamForm.reset();

            getReports();

        }
        catch (error) {

            console.error(error);

            alert(
                "Cannot connect to the server."
            );
        }

    }
);


// ========================================
// SEARCH
// ========================================

searchInput.addEventListener(
    "input",
    function() {

        const searchText =
            searchInput.value
                .toLowerCase();


        const filteredReports =
            reports.filter(report => {

                return (

                    report.name
                        .toLowerCase()
                        .includes(searchText)

                    ||

                    report.type
                        .toLowerCase()
                        .includes(searchText)

                    ||

                    report.status
                        .toLowerCase()
                        .includes(searchText)

                    ||

                    report.risk
                        .toLowerCase()
                        .includes(searchText)

                );

            });


        displayReports(
            filteredReports
        );

    }
);


// ========================================
// VIEW REPORT
// ========================================

async function viewReport(id) {

    try {

        const response =
            await fetch(
                `${API_URL}/${id}`
            );


        const report =
            await response.json();


        if (!response.ok) {

            alert(
                report.message
            );

            return;
        }


        showReportDetails(report);

    }
    catch (error) {

        console.error(error);

        alert(
            "Unable to get report."
        );
    }
}


// ========================================
// SHOW REPORT DETAILS
// ========================================

function showReportDetails(report) {

    let existingPanel =
        document.getElementById(
            "reportDetailsPanel"
        );


    if (existingPanel) {
        existingPanel.remove();
    }


    let riskClass = "risk-low";


    if (report.risk === "MEDIUM") {
        riskClass = "risk-medium";
    }

    if (report.risk === "HIGH") {
        riskClass = "risk-high";
    }

    if (report.risk === "CRITICAL") {
        riskClass = "risk-critical";
    }


    const reasons =
        report.riskReasons || [];


    const reasonList =
        reasons.map(reason => {

            return `<li>${reason}</li>`;

        }).join("");


    const panel =
        document.createElement("div");


    panel.id =
        "reportDetailsPanel";


    panel.className =
        "details-panel";


    panel.innerHTML = `

        <div class="details-box">

            <div class="details-header">

                <div>

                    <span class="details-label">
                        SCAM SHIELD
                    </span>

                    <h2>
                        Report #${report.id}
                    </h2>

                </div>


                <button
                    class="close-details"
                    onclick="closeDetails()"
                >
                    ×
                </button>

            </div>


            <div class="details-risk">

                <div>

                    <span>
                        RISK SCORE
                    </span>

                    <strong>
                        ${report.riskScore}/100
                    </strong>

                </div>


                <span class="${riskClass}">
                    ${report.risk}
                </span>

            </div>


            <div class="details-grid">

                <div class="detail-item">

                    <span>
                        Reporter
                    </span>

                    <strong>
                        ${report.name}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Phone
                    </span>

                    <strong>
                        ${report.phone}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Amount
                    </span>

                    <strong>
                        ₹${Number(report.amount)
                            .toLocaleString("en-IN")}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Scam Type
                    </span>

                    <strong>
                        ${report.type}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Incident Date
                    </span>

                    <strong>
                        ${report.date}
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Transaction ID
                    </span>

                    <strong>
                        ${
                            report.transactionId ||
                            "Not provided"
                        }
                    </strong>

                </div>


                <div class="detail-item">

                    <span>
                        Status
                    </span>

                    <strong>
                        ${report.status}
                    </strong>

                </div>

            </div>


            <div class="details-section">

                <h3>
                    Why was this flagged?
                </h3>

                <ul>
                    ${reasonList}
                </ul>

            </div>


            <div class="details-section">

                <h3>
                    What happened?
                </h3>

                <p>
                    ${report.description}
                </p>

            </div>


        </div>

    `;


    document.body.appendChild(panel);


    panel.scrollIntoView({
        behavior: "smooth"
    });
}


// ========================================
// CLOSE DETAILS
// ========================================

function closeDetails() {

    const panel =
        document.getElementById(
            "reportDetailsPanel"
        );


    if (panel) {
        panel.remove();
    }
}


// ========================================
// CHANGE STATUS
// ========================================

async function changeStatus(
    id,
    newStatus
) {

    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            status: newStatus
                        })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );

            return;
        }


        const report =
            reports.find(
                report =>
                    report.id === id
            );


        if (report) {
            report.status = newStatus;
        }


        displayReports(reports);

        updateDashboard();

    }
    catch (error) {

        console.error(error);

        alert(
            "Unable to update status."
        );
    }
}


// ========================================
// DELETE REPORT
// ========================================

async function deleteReport(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this report?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message
            );

            return;
        }


        closeDetails();

        getReports();

    }
    catch (error) {

        console.error(error);

        alert(
            "Unable to delete report."
        );
    }
}


// ========================================
// START APPLICATION
// ========================================

getReports();