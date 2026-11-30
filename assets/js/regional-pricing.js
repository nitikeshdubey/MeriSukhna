/* No country restriction: every visitor can use the site. Prices are not shown; every request is quoted on WhatsApp.
   region-allowed is kept because other scripts check it. */
document.documentElement.classList.add('region-allowed');
window.packagePriceText = () => 'Personal quote on WhatsApp';
