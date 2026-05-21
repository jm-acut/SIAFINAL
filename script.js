const API_URL = "https://sia-finalbackend.onrender.com/api";

let productCount = 1;

// =====================
// AUTH
// =====================

async function createAccount() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");

    try {

        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password,
                confirmPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.innerText = data.message;
            return;
        }

        message.style.color = "green";
        message.innerText = data.message;

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000);

    } catch(error) {
        message.innerText = "Server Error";
    }
}

async function login() {

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("message");

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.innerText = data.message;
            return;
        }

        localStorage.setItem(
            "loggedInUser",
            JSON.stringify(data.user)
        );

        message.style.color = "green";
        message.innerText = data.message;

        setTimeout(() => {
            window.location.href = "home.html";
        }, 1000);

    } catch(error) {
        message.innerText = "Server Error";
    }
}

function goToCreate() {
    window.location.href = "create.html";
}

function goToLogin() {
    window.location.href = "index.html";
}

// =====================
// PRODUCT QUANTITY
// =====================

function increase() {
    productCount++;
    document.getElementById("count").innerText = productCount;
}

function decrease() {

    if (productCount > 1) {
        productCount--;
        document.getElementById("count").innerText = productCount;
    }
}

// =====================
// CART
// =====================

async function addToCart() {

    const details = document.querySelector(".product-details");

    const product = {
        id: details.dataset.productId,
        name: details.dataset.productName,
        price: parseFloat(details.dataset.productPrice),
        image: details.dataset.productImage,
        quantity: productCount
    };

    try {

        const response = await fetch(`${API_URL}/cart`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        const data = await response.json();

        alert(data.message);

    } catch(error) {
        alert("Failed to add cart");
    }
}

async function displayCartItems() {

    const cartItems = document.getElementById("cartItems");
    const totalPrice = document.getElementById("cartTotal");

    if (!cartItems || !totalPrice) return;

    try {

        const response = await fetch(`${API_URL}/cart`);

        const cart = await response.json();

        cartItems.innerHTML = "";

        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = "<p>Your cart is empty</p>";
            totalPrice.innerText = "0.00";
            return;
        }

        cart.forEach(item => {

            total += item.price * item.quantity;

            const div = document.createElement("div");

            div.className = "cart-item";

            div.innerHTML = `
                <img src="${item.image}">
                <div class="cart-info">
                    <h3>${item.name}</h3>
                    <p>₱${item.price}</p>
                    <p>Quantity: ${item.quantity}</p>
                </div>

                <button class="remove-btn"
                    onclick="removeFromCart('${item.id}')">
                    Remove
                </button>
            `;

            cartItems.appendChild(div);
        });

        totalPrice.innerText = total.toFixed(2);

    } catch(error) {
        cartItems.innerHTML = "<p>Failed to load cart</p>";
    }
}

async function removeFromCart(id) {

    try {

        const response = await fetch(
            `${API_URL}/cart/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        alert(data.message);

        displayCartItems();

    } catch(error) {
        alert("Failed to remove item");
    }
}

function clearCart() {
    location.reload();
}

function goToCheckout() {
    window.location.href = "checkout.html";
}

// =====================
// CHECKOUT
// =====================

async function placeOrder() {

    const fullName =
        document.getElementById("fullName").value;

    const email =
        document.getElementById("emailAddress").value;

    const phone =
        document.getElementById("phoneNumber").value;

    const address =
        document.getElementById("deliveryAddress").value;

    if (!fullName || !email || !phone || !address) {
        alert("Please fill all fields");
        return;
    }

    try {

        const cartResponse =
            await fetch(`${API_URL}/cart`);

        const cart =
            await cartResponse.json();

        let total = 0;

        cart.forEach(item => {
            total += item.price * item.quantity;
        });

        const response = await fetch(
            `${API_URL}/orders`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: fullName,
                    email,
                    phone,
                    address,
                    items: cart,
                    total
                })
            }
        );

        const data = await response.json();

        localStorage.setItem(
            "currentOrder",
            JSON.stringify(data.order)
        );

        alert(data.message);

        window.location.href =
            "order-confirmation.html";

    } catch(error) {
        alert("Order failed");
    }
}

// =====================
// AUTO LOAD
// =====================

displayCartItems();