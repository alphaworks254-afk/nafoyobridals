// Product database
const products = [
    {
        name: "Elegant Wedding Gown",
        price: 300,
        image: "img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png",
        url: "product.html?product=Elegant%20Wedding%20Gown&price=300&image=img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png"
    },
    {
        name: "Vintage Wedding Gown",
        price: 250,
        image: "img/goun 3.webp",
        url: "product.html?product=Vintage%20Wedding%20Gown&price=250&image=img/goun%203.webp"
    },
    {
        name: "Modern Wedding Gown",
        price: 400,
        image: "img/goun 4.jpeg",
        url: "product.html?product=Modern%20Wedding%20Gown&price=400&image=img/goun%204.jpeg"
    },
    {
        name: "Classic Wedding Gown",
        price: 350,
        image: "img/goun 5.jpg",
        url: "product.html?product=Classic%20Wedding%20Gown&price=350&image=img/goun%205.jpg"
    },
    {
        // Product database
        const products = [
            {
                name: "Elegant Wedding Gown",
                price: 300,
                image: "img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png",
                url: "product.html?product=Elegant%20Wedding%20Gown&price=300&image=img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png"
            },
            {
                name: "Vintage Wedding Gown",
                price: 250,
                image: "img/goun 3.webp",
                url: "product.html?product=Vintage%20Wedding%20Gown&price=250&image=img/goun%203.webp"
            },
            {
                name: "Modern Wedding Gown",
                price: 400,
                image: "img/goun 4.jpeg",
                url: "product.html?product=Modern%20Wedding%20Gown&price=400&image=img/goun%204.jpeg"
            },
            {
                name: "Classic Wedding Gown",
                price: 350,
                image: "img/goun 5.jpg",
                url: "product.html?product=Classic%20Wedding%20Gown&price=350&image=img/goun%205.jpg"
            },
            {
                name: "Groom Gown",
                price: 180,
                image: "img/goun 6.jpg",
                url: "product.html?product=Groom%20Gown&price=180&image=img/goun%206.jpg"
            }
        ];

        // --- Utilities ---
        function formatPrice(price) {
            return `$${Number(price).toFixed(2)}`;
        }

        function debounce(fn, wait) {
            let t;
            return function (...args) {
                clearTimeout(t);
                t = setTimeout(() => fn.apply(this, args), wait);
            };
        }

        // Create and initialize search suggestions container
        function initializeSearchSuggestions() {
            const searchContainer = document.querySelector('.search-container');
            if (!searchContainer) return null;

            let suggestionsContainer = document.querySelector('.search-suggestions');
            if (!suggestionsContainer) {
                suggestionsContainer = document.createElement('div');
                suggestionsContainer.className = 'search-suggestions';
                suggestionsContainer.setAttribute('role', 'listbox');
                suggestionsContainer.style.display = 'none';
                searchContainer.appendChild(suggestionsContainer);
            }
            return suggestionsContainer;
        }

        // Render suggestions into the container
        function renderSuggestions(matches, suggestionsContainer) {
            suggestionsContainer.innerHTML = '';
            matches.forEach((product, idx) => {
                const suggestion = document.createElement('div');
                suggestion.className = 'search-suggestion';
                suggestion.setAttribute('role', 'option');
                suggestion.dataset.url = product.url;
                suggestion.dataset.index = idx;
                suggestion.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <div class="suggestion-details">
                        <div class="suggestion-name">${product.name}</div>
                        <div class="suggestion-price">${formatPrice(product.price)}</div>
                    </div>
                `;

                // Click selects and navigates
                suggestion.addEventListener('click', (e) => {
                    const input = document.getElementById('search-input');
                    if (input) input.value = product.name;
                    // Small timeout so user sees selection; then navigate
                    window.location.href = product.url;
                });

                // Mouseover highlights
                suggestion.addEventListener('mouseover', () => {
                    clearHighlighted(suggestionsContainer);
                    suggestion.classList.add('highlight');
                });

                suggestionsContainer.appendChild(suggestion);
            });
        }

        function clearHighlighted(container) {
            container.querySelectorAll('.search-suggestion.highlight').forEach(el => el.classList.remove('highlight'));
        }

        // Handle search input (real-time)
        function handleSearchInput(event) {
            const searchInput = event.target;
            const query = searchInput.value.toLowerCase().trim();
            const suggestionsContainer = document.querySelector('.search-suggestions');
            if (!suggestionsContainer) return;

            // Minimum characters to start suggesting
            const minChars = 1;
            if (query.length < minChars) {
                suggestionsContainer.style.display = 'none';
                suggestionsContainer.innerHTML = '';
                return;
            }

            // Filter products based on search query (name startsWith preferred, fallback to includes)
            const starts = products.filter(p => p.name.toLowerCase().startsWith(query));
            const includes = products.filter(p => !p.name.toLowerCase().startsWith(query) && p.name.toLowerCase().includes(query));
            const matches = starts.concat(includes).slice(0, 10); // limit to 10

            if (matches.length > 0) {
                renderSuggestions(matches, suggestionsContainer);
                suggestionsContainer.style.display = 'block';
            } else {
                suggestionsContainer.style.display = 'none';
                suggestionsContainer.innerHTML = '';
            }
        }

        // Keyboard navigation for suggestions
        function handleSearchKeyboard(e) {
            const suggestionsContainer = document.querySelector('.search-suggestions');
            if (!suggestionsContainer || suggestionsContainer.style.display === 'none') return;

            const items = Array.from(suggestionsContainer.querySelectorAll('.search-suggestion'));
            if (items.length === 0) return;

            const currentIndex = items.findIndex(i => i.classList.contains('highlight'));

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                const next = (currentIndex + 1) % items.length;
                clearHighlighted(suggestionsContainer);
                items[next].classList.add('highlight');
                items[next].scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                const prev = (currentIndex <= 0) ? items.length - 1 : currentIndex - 1;
                clearHighlighted(suggestionsContainer);
                items[prev].classList.add('highlight');
                items[prev].scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter') {
                const selected = items[currentIndex] || items[0];
                if (selected) {
                    const url = selected.dataset.url;
                    const name = selected.querySelector('.suggestion-name')?.textContent || '';
                    const input = document.getElementById('search-input');
                    if (input) input.value = name;
                    window.location.href = url;
                }
            } else if (e.key === 'Escape') {
                suggestionsContainer.style.display = 'none';
            }
        }

        // Handle search form submission (go to first match)
        function handleSearchSubmit(event) {
            event.preventDefault();
            const input = document.getElementById('search-input');
            if (!input) return;
            const query = input.value.toLowerCase().trim();
            if (!query) return;
            const matching = products.find(p => p.name.toLowerCase().includes(query));
            if (matching) {
                window.location.href = matching.url;
            }
        }

        // Initialize search functionality when DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            const suggestionsContainer = initializeSearchSuggestions();
            const searchInput = document.getElementById('search-input');
            const searchForm = document.querySelector('.search-form');

            if (searchInput) {
                const debounced = debounce(handleSearchInput, 120);
                searchInput.addEventListener('input', debounced);
                searchInput.addEventListener('keydown', handleSearchKeyboard);
            }

            if (searchForm) {
                searchForm.addEventListener('submit', handleSearchSubmit);
            }

            // Close suggestions when clicking outside
            document.addEventListener('click', (event) => {
                const suggestions = document.querySelector('.search-suggestions');
                const searchContainer = document.querySelector('.search-container');
                if (suggestions && searchContainer && !searchContainer.contains(event.target)) {
                    suggestions.style.display = 'none';
                }
            });
        });