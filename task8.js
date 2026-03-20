let allProducts = [];
let filteredProducts = [];
let cart = [];

const productGrid = document.getElementById("product-grid");
const statusMessage = document.getElementById("status-message");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortLowBtn = document.getElementById("sort-low");
const sortHighBtn = document.getElementById("sort-high");

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotalPrice = document.getElementById("cart-total-price");

const apiurl = "https://fakestoreapi.com/products";

fetch(apiurl)
    .then(response => response.json())
    .then(products => {
        allProducts = products;
        filteredProducts = [...allProducts];
        populateCategories();
        init();
    })
    .catch(error => {
        console.error("Error fetching products:", error);
        statusMessage.textContent = "Error loading products. Please try again.";
    });

function populateCategories() {
    const categories = [...new Set(allProducts.map(p => p.category))];

    const options = categoryFilter.querySelectorAll("option");
    options.forEach((option, index) => {
        if (index > 0) option.remove();
    });

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryFilter.appendChild(option);
    });
}

function init() {
    statusMessage.textContent = "Loading products...";

    setTimeout(() => {
        displayProducts(filteredProducts);
        statusMessage.textContent = "";
    }, 500);

    loadCart();
}

function displayProducts(products) {
    productGrid.innerHTML = "";

    if (products.length === 0) {
        productGrid.innerHTML = "<p style='text-align: center; padding: 20px; color: #999;'>No products found</p>";
        return;
    }

    products.forEach(product => {
        const card = document.createElement("div");
        card.classList.add("product-card");

        const isInCart = cart.some(item => item.id === product.id);
        const cartQty = cart.find(item => item.id === product.id)?.quantity || 0;
        const btnClass = isInCart ? "added-to-cart" : "";
        const btnText = isInCart ? `In Cart (${cartQty})` : "Add to Cart";

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h3>${product.title.slice(0, 50)}</h3>
                <p class="category">${product.category}</p>
                <p class="price">$${product.price.toFixed(2)}</p>
                <p class="rating">⭐ ${product.rating.rate} (${product.rating.count})</p>
                <button class="add-to-cart-btn ${btnClass}" onclick="addToCart(${product.id})">${btnText}</button>
            </div>
        `;

        productGrid.appendChild(card);
    });
}

searchInput.addEventListener("input", () => {
    const value = searchInput.value.toLowerCase();

    filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(value) ||
        product.category.toLowerCase().includes(value)
    );

    displayProducts(filteredProducts);
});

categoryFilter.addEventListener("change", () => {
    const category = categoryFilter.value;

    if (category === "all") {
        filteredProducts = allProducts;
    } else {
        filteredProducts = allProducts.filter(p => p.category === category);
    }

    displayProducts(filteredProducts);
});

sortLowBtn.addEventListener("click", () => {
    filteredProducts.sort((a, b) => a.price - b.price);
    displayProducts(filteredProducts);
});

sortHighBtn.addEventListener("click", () => {
    filteredProducts.sort((a, b) => b.price - a.price);
    displayProducts(filteredProducts);
});

function addToCart(id) {
    const product = allProducts.find(p => p.id === id);

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    showToast();
}

function updateCart() {
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p style='text-align: center; color: #999; padding: 20px;'>Your cart is empty</p>";
    } else {
        cart.forEach(item => {
            const div = document.createElement("div");
            div.classList.add("cart-item");

            div.innerHTML = `
                <span class="cart-item-title">${item.title.slice(0, 20)}</span>
                <div class="cart-item-qty">
                    <button onclick="decreaseQty(${item.id})" class="qty-btn">−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button onclick="increaseQty(${item.id})" class="qty-btn">+</button>
                </div>
                <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                <button onclick="removeFromCart(${item.id})" class="remove-btn" title="Remove from cart">×</button>
            `;

            cartItemsContainer.appendChild(div);
        });
    }

    cartCount.textContent = cart.reduce((acc, item) => acc + item.quantity, 0);

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    cartTotalPrice.textContent = `$${total.toFixed(2)}`;

    localStorage.setItem("cart", JSON.stringify(cart));

    displayProducts(filteredProducts);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function increaseQty(id) {
    const item = cart.find(p => p.id === id);
    item.quantity++;
    updateCart();
}

function decreaseQty(id) {
    const item = cart.find(p => p.id === id);

    if (item.quantity > 1) {
        item.quantity--;
    } else {
        removeFromCart(id);
    }

    updateCart();
}

function loadCart() {
    const saved = localStorage.getItem("cart");
    if (saved) {
        cart = JSON.parse(saved);
        updateCart();
    }
}

function showToast(message = "✓ Added to cart") {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 4px;
            font-size: 14px;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s;
        `;
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = "1";

    setTimeout(() => {
        toast.style.opacity = "0";
    }, 2000);
}

init();