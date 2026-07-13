const PDFDocument = require("pdfkit");

// Streams a simple PDF receipt straight to the response - no temp files.
// order: row from OrderModel.getOrderForViewer (has restaurant_name, username, etc.)
// items: rows from OrderModel.getOrderItems (has menu_name, quantity, price)
function streamOrderReceiptPDF(order, items, res) {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  doc.fontSize(20).text("Order Receipt", { align: "center" });
  doc.moveDown();

  doc.fontSize(12);
  doc.text(`Order #${order.id}`);
  doc.text(`Restaurant: ${order.restaurant_name}`);
  doc.text(`Customer: ${order.username || ""}`);
  doc.text(`Date: ${new Date(order.created_at).toLocaleString()}`);
  if (order.delivery_address) {
    doc.text(`Delivery address: ${order.delivery_address}`);
  }
  doc.moveDown();

  doc.fontSize(14).text("Items", { underline: true });
  doc.moveDown(0.5);

  doc.fontSize(12);
  let computedTotal = 0;
  items.forEach((item) => {
    const lineTotal = Number(item.price) * item.quantity;
    computedTotal += lineTotal;
    doc.text(
      `${item.menu_name}  x${item.quantity}  —  ${Number(item.price).toLocaleString()} FCFA each  =  ${lineTotal.toLocaleString()} FCFA`
    );
  });

  doc.moveDown();
  doc.fontSize(14).text(`Total: ${Number(order.total_amount).toLocaleString()} FCFA`, { align: "right" });

  doc.moveDown(2);
  doc.fontSize(10).fillColor("gray").text("Thank you for your order!", { align: "center" });

  doc.end();
}

module.exports = { streamOrderReceiptPDF };
