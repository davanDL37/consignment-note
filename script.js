document.addEventListener('DOMContentLoaded', function () {
    // Initialize with one item row
    addItemRow();

    // Event Listeners
    document.getElementById('addItemBtn').addEventListener('click', addItemRow);
    document.getElementById('consignmentForm').addEventListener('input', calculateTotals);
    document.getElementById('consignmentForm').addEventListener('submit', handleSubmit);
});

function addItemRow() {
    const tbody = document.querySelector('#itemsTable tbody');
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="number" name="packages[]" class="row-pkg" min="1"></td>
        <td><input type="text" name="description[]" class="row-desc"></td>
        <td><input type="text" name="hsn[]" class="row-hsn"></td>
        <td><input type="number" name="actualWeight[]" class="row-actual-wt" step="0.01"></td>
        <td><input type="number" name="chargedWeight[]" class="row-charged-wt" step="0.01"></td>
        <td><input type="number" name="rate[]" class="row-rate" step="0.01"></td>
        <td><input type="number" name="value[]" class="row-val" step="0.01"></td>
        <td><button type="button" class="btn-remove" onclick="removeRow(this)">X</button></td>
    `;
    tbody.appendChild(tr);
}

function removeRow(btn) {
    const tbody = document.querySelector('#itemsTable tbody');
    if (tbody.rows.length > 1) {
        btn.closest('tr').remove();
        calculateTotals();
    } else {
        alert("At least one item row is required.");
    }
}

function calculateTotals() {
    // 1. Calculate Item Values (if Rate is per unit, usually rate * weight or rate * pkg)
    // For this generic form, we'll assume 'Value' is manually entered or Rate is just informational unless specified.
    // However, usually Freight is the main charge.
    // Let's just sum up the charges section for now as per the form structure.

    const freight = parseFloat(document.querySelector('input[name="freight"]').value) || 0;
    const hamali = parseFloat(document.querySelector('input[name="hamali"]').value) || 0;
    const doorCol = parseFloat(document.querySelector('input[name="doorCollection"]').value) || 0;
    const doorDel = parseFloat(document.querySelector('input[name="doorDelivery"]').value) || 0;
    const other = parseFloat(document.querySelector('input[name="otherCharges"]').value) || 0;

    const subTotal = freight + hamali + doorCol + doorDel + other;
    document.querySelector('input[name="subTotal"]').value = subTotal.toFixed(2);

    const gstRate = parseFloat(document.querySelector('input[name="gstRate"]').value) || 0;
    const gstAmount = subTotal * (gstRate / 100);
    document.querySelector('input[name="gstAmount"]').value = gstAmount.toFixed(2);

    const grandTotal = subTotal + gstAmount;
    document.querySelector('input[name="grandTotal"]').value = Math.round(grandTotal).toFixed(2);
}

function handleSubmit(e) {
    e.preventDefault();

    const submitBtn = document.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerText;
    submitBtn.innerText = 'Processing...';
    submitBtn.disabled = true;

    // Collect Data
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    // Handle Arrays (Items)
    data.items = [];
    const packages = formData.getAll('packages[]');
    const descriptions = formData.getAll('description[]');
    const hsn = formData.getAll('hsn[]');
    const actualWt = formData.getAll('actualWeight[]');
    const chargedWt = formData.getAll('chargedWeight[]');
    const rates = formData.getAll('rate[]');
    const values = formData.getAll('value[]');

    for (let i = 0; i < packages.length; i++) {
        data.items.push({
            packages: packages[i],
            description: descriptions[i],
            hsn: hsn[i],
            actualWeight: actualWt[i],
            chargedWeight: chargedWt[i],
            rate: rates[i],
            value: values[i]
        });
    }

    // Send to Google Apps Script
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxW4yx3T8GnK5hb2xKuCA7EABih7j5lKyrgGuv6aI57XrB7rE9w3eKkgKYY0tKwxUJXtA/exec';

    fetch(SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify(data)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok: ' + response.statusText);
            }
            return response.text().then(text => {
                try {
                    return JSON.parse(text);
                } catch (e) {
                    throw new Error('Server returned non-JSON response: ' + text);
                }
            });
        })
        .then(result => {
            console.log('Server Response:', result);
            if (result.status === 'success') {
                alert('Consignment Note Saved! GR No: ' + result.grNo);
                // Optionally open PDF
                if (result.pdfUrl) {
                    window.open(result.pdfUrl, '_blank');
                }
                e.target.reset();
                addItemRow(); // Reset items
            } else {
                alert('Error from server: ' + result.message);
            }
        })
        .catch(error => {
            console.error('Submission Error:', error);
            alert('Submission failed: ' + error.message + '\n\nCheck the browser console (F12) for more details.');
        })
        .finally(() => {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        });
}
