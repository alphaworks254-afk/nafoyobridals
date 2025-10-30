// Payment functionality
document.addEventListener('DOMContentLoaded', () => {
    // Payment page functionality
    if (document.getElementById('pay-mpesa')) {
        const urlParams = new URLSearchParams(window.location.search);
        const total = urlParams.get('total') || 0;

        // Update all amount displays
        const amountElements = [
            document.getElementById('payment-amount'),
            document.getElementById('items-total')
        ];

        amountElements.forEach(element => {
            if (element) {
                element.textContent = `Ksh ${parseFloat(total).toFixed(2)}`;
            }
        });

        // Set shipping cost (you can make this dynamic based on location)
        const shippingElement = document.getElementById('shipping-cost');
        if (shippingElement) {
            shippingElement.textContent = 'Ksh 0.00'; // Free shipping for now
        }

        document.getElementById('pay-mpesa').addEventListener('click', async () => {
            const mobileNumber = document.getElementById('mobile-number').value;
            if (!mobileNumber || !/^(07|01)\d{8}$/.test(mobileNumber)) {
                alert('Please enter a valid Kenyan mobile number starting with 07 or 01.');
                return;
            }

            // Format phone number for M-Pesa (add +254 prefix)
            const formattedNumber = mobileNumber.startsWith('0') ? `+254${mobileNumber.slice(1)}` : `+254${mobileNumber}`;

            // Show loading state
            const button = document.getElementById('pay-mpesa');
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            button.disabled = true;

            try {
                const response = await fetch('http://localhost:3001/stkpush', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        phoneNumber: formattedNumber,
                        amount: parseFloat(total)
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    alert(`Payment initiated to +254112759505. Please check your phone for M-Pesa prompt and enter PIN for Ksh ${parseFloat(total).toFixed(2)}.`);
                    // Wait for payment confirmation (in a real app, you'd handle callbacks)
                    setTimeout(() => {
                        alert('Payment successful! Thank you for your purchase.');
                        // Record the sale in adminSalesData
                        const adminSalesData = JSON.parse(localStorage.getItem('adminSalesData')) || [];
                        const sale = {
                            date: new Date().toISOString(),
                            amount: parseFloat(total)
                        };
                        adminSalesData.push(sale);
                        localStorage.setItem('adminSalesData', JSON.stringify(adminSalesData));
                        localStorage.removeItem('cart');
                        window.location.href = 'index.html';
                    }, 10000); // Increased timeout for real payment
                } else {
                    alert('Payment initiation failed. Please try again.');
                    button.innerHTML = originalText;
                    button.disabled = false;
                }
            } catch (error) {
                console.error('Payment error:', error);
                alert('An error occurred. Please try again.');
                button.innerHTML = originalText;
                button.disabled = false;
            }
        });
    }
});
