// Product page functionality
document.addEventListener('DOMContentLoaded', () => {
    // Populate product details from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const productName = urlParams.get('product');
    const productPrice = urlParams.get('price');
    const productImage = urlParams.get('image');

    if (productName && productPrice && productImage) {
        document.getElementById('product-image').src = productImage;
        document.getElementById('product-image').alt = productName;
        document.getElementById('product-title').textContent = productName;
        document.getElementById('product-price').textContent = `Ksh ${parseFloat(productPrice).toFixed(2)}`;
    }

    // Handle add to cart button on product page
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            // Disable the button and show loading text
            addToCartBtn.disabled = true;
            addToCartBtn.textContent = 'Adding...';

            const waist = document.getElementById('waist').value;
            const height = document.getElementById('height').value;
            const thickness = document.getElementById('thickness').value;
            const quantity = parseInt(document.getElementById('quantity').value) || 1;
            const orderDate = document.getElementById('order-date').value;

            // Optional sizing inputs
            let sizing = null;
            if (waist && height && thickness && waist > 0 && height > 0 && thickness > 0) {
                sizing = { waist: parseFloat(waist), height: parseFloat(height), thickness: parseFloat(thickness) };
            }

            if (quantity <= 0) {
                alert('Please enter a valid quantity.');
                // Re-enable button if validation fails
                addToCartBtn.disabled = false;
                addToCartBtn.textContent = 'Add to Cart';
                return;
            }

            // Check if it's an added product and update stock
            const addedProducts = JSON.parse(localStorage.getItem('addedProducts')) || [];
            const productStock = JSON.parse(localStorage.getItem('productStock')) || {};
            const isAddedProduct = addedProducts.some(p => p.name === productName);

            if (isAddedProduct && (productStock[productName] || 0) < quantity) {
                alert('Not enough stock available.');
                // Re-enable button if validation fails
                addToCartBtn.disabled = false;
                addToCartBtn.textContent = 'Add to Cart';
                return;
            }

            // Add to cart (pass the button so it can be disabled/re-enabled)
            addToCart(productName, productPrice, productImage, sizing, quantity, orderDate, addToCartBtn);

            // Update stock if it's an added product
            if (isAddedProduct) {
                productStock[productName] = (productStock[productName] || 0) - quantity;
                localStorage.setItem('productStock', JSON.stringify(productStock));
            }
        });
    }
});
