# Welcome to your Expo app 👋
# Welcome to FakeStore App 

## Get started

1. Install dependencies
   npm install


2. Start the app
   npm start

**📌 App Structure**

The app contains Tab Navigation with the following screens:

Home – Displays all products fetched from the Fake Store API

About – Basic app information

Contact – Contact details or support information

Profile – User-related information

Routing is managed using Expo Router (file-based routing).

**🏬 Home Screen (Products List)**

Fetches product data from:
https://fakestoreapi.com/

Displays list of all products

Clicking a product opens a Product Details page

📄 Product Details

**Shows full information about the selected product:**

Title
Image
Description
Price

**Actions:**

Add to Cart – Adds the product to Redux cart state
Buy Now – Navigates directly to shipping details screen

**🛒 Cart Functionality**

A cart icon is always visible at the bottom corner of the screen

Displays products added to the cart

Allows updating quantity or removing items

All cart data is managed cleanly using Redux Toolkit

**🧾 Buy Now / Place Order**

If the user chooses Buy Now:

Redirect to Shipping Details page

Fill user name, phone number, and address

Confirm and Place Order

**🗂 Tech Stack**

React Native (Expo)

Expo Router (File-Based Routing)

Redux Toolkit for global state management

FakeStore API for product data

React Navigation for navigation structure

**📝 Notes**

All states (cart, product details) are handled using Redux Toolkit slices

Clean folder structure and reusable components

Ideal for interview task submissions and learning
