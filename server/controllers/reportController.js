import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import Animal from '../models/Animal.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

// Helper function to format date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// @desc    Generate Sales Report (PDF)
// @route   GET /api/admin/reports/sales/pdf
// @access  Private/Admin
export const generateSalesReportPDF = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build query
    const query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Fetch orders
    const orders = await Order.find(query)
      .populate('buyer', 'name email')
      .populate('vendor', 'name email')
      .populate('products.product', 'name')
      .sort({ createdAt: -1 });

    // Fetch sold animals
    const soldAnimals = await Animal.find({ ...query, status: 'sold' })
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });

    // Calculate totals
    const totalOrderRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalAnimalRevenue = soldAnimals.reduce((sum, animal) => sum + animal.price, 0);
    const totalRevenue = totalOrderRevenue + totalAnimalRevenue;

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="sales-report-${Date.now()}.pdf"`);
    
    // Pipe to response
    doc.pipe(res);

    // Title
    doc.fontSize(20).text('Sales Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${formatDate(new Date())}`, { align: 'center' });
    if (startDate || endDate) {
      doc.text(`Period: ${startDate ? formatDate(startDate) : 'Start'} - ${endDate ? formatDate(endDate) : 'Now'}`, { align: 'center' });
    }
    doc.moveDown(2);

    // Summary
    doc.fontSize(16).text('Summary', { underline: true });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Total Product Orders: ${orders.length}`);
    doc.text(`Total Animals Sold: ${soldAnimals.length}`);
    doc.text(`Product Revenue: Rs. ${totalOrderRevenue.toLocaleString()}`);
    doc.text(`Animal Revenue: Rs. ${totalAnimalRevenue.toLocaleString()}`);
    doc.fontSize(14).text(`Total Revenue: Rs. ${totalRevenue.toLocaleString()}`, { bold: true });
    doc.moveDown(2);

    // Product Orders Section
    if (orders.length > 0) {
      doc.fontSize(16).text('Product Orders', { underline: true });
      doc.moveDown();
      
      orders.slice(0, 20).forEach((order, index) => {
        doc.fontSize(10);
        doc.text(`${index + 1}. Order #${order._id.toString().slice(-6)}`, { continued: true });
        doc.text(` - Rs. ${order.totalAmount}`, { align: 'right' });
        doc.fontSize(9);
        doc.text(`   Buyer: ${order.buyer?.name || 'N/A'} | Vendor: ${order.vendor?.name || 'N/A'}`);
        doc.text(`   Status: ${order.status} | Date: ${formatDate(order.createdAt)}`);
        doc.moveDown(0.5);
      });

      if (orders.length > 20) {
        doc.text(`... and ${orders.length - 20} more orders`);
      }
    }

    doc.addPage();

    // Sold Animals Section
    if (soldAnimals.length > 0) {
      doc.fontSize(16).text('Animals Sold', { underline: true });
      doc.moveDown();
      
      soldAnimals.slice(0, 20).forEach((animal, index) => {
        doc.fontSize(10);
        doc.text(`${index + 1}. ${animal.category} - ${animal.breed}`, { continued: true });
        doc.text(` - Rs. ${animal.price}`, { align: 'right' });
        doc.fontSize(9);
        doc.text(`   Seller: ${animal.seller?.name || 'N/A'}`);
        doc.text(`   Date: ${formatDate(animal.createdAt)}`);
        doc.moveDown(0.5);
      });

      if (soldAnimals.length > 20) {
        doc.text(`... and ${soldAnimals.length - 20} more animals`);
      }
    }

    doc.end();
  } catch (error) {
    console.error('Generate sales report PDF error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating sales report',
        error: error.message
      });
    }
  }
};

// @desc    Generate Sales Report (Excel)
// @route   GET /api/admin/reports/sales/excel
// @access  Private/Admin
export const generateSalesReportExcel = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build query
    const query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Fetch data
    const orders = await Order.find(query)
      .populate('buyer', 'name email')
      .populate('vendor', 'name email')
      .populate('products.product', 'name')
      .sort({ createdAt: -1 });

    const soldAnimals = await Animal.find({ ...query, status: 'sold' })
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 }
    ];

    const totalOrderRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalAnimalRevenue = soldAnimals.reduce((sum, animal) => sum + animal.price, 0);

    summarySheet.addRows([
      { metric: 'Total Product Orders', value: orders.length },
      { metric: 'Total Animals Sold', value: soldAnimals.length },
      { metric: 'Product Revenue (Rs.)', value: totalOrderRevenue },
      { metric: 'Animal Revenue (Rs.)', value: totalAnimalRevenue },
      { metric: 'Total Revenue (Rs.)', value: totalOrderRevenue + totalAnimalRevenue },
      { metric: 'Report Generated', value: formatDate(new Date()) }
    ]);

    // Product Orders Sheet
    const ordersSheet = workbook.addWorksheet('Product Orders');
    ordersSheet.columns = [
      { header: 'Order ID', key: 'orderId', width: 15 },
      { header: 'Buyer', key: 'buyer', width: 20 },
      { header: 'Vendor', key: 'vendor', width: 20 },
      { header: 'Amount (Rs.)', key: 'amount', width: 15 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Payment Method', key: 'payment', width: 15 },
      { header: 'Date', key: 'date', width: 15 }
    ];

    orders.forEach(order => {
      ordersSheet.addRow({
        orderId: order._id.toString().slice(-8),
        buyer: order.buyer?.name || 'N/A',
        vendor: order.vendor?.name || 'N/A',
        amount: order.totalAmount,
        status: order.status,
        payment: order.paymentMethod,
        date: formatDate(order.createdAt)
      });
    });

    // Sold Animals Sheet
    const animalsSheet = workbook.addWorksheet('Animals Sold');
    animalsSheet.columns = [
      { header: 'Animal ID', key: 'animalId', width: 15 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'Breed', key: 'breed', width: 20 },
      { header: 'Seller', key: 'seller', width: 20 },
      { header: 'Price (Rs.)', key: 'price', width: 15 },
      { header: 'Date', key: 'date', width: 15 }
    ];

    soldAnimals.forEach(animal => {
      animalsSheet.addRow({
        animalId: animal._id.toString().slice(-8),
        category: animal.category,
        breed: animal.breed,
        seller: animal.seller?.name || 'N/A',
        price: animal.price,
        date: formatDate(animal.createdAt)
      });
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="sales-report-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Generate sales report Excel error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating sales report',
        error: error.message
      });
    }
  }
};

// @desc    Generate Users Report (PDF)
// @route   GET /api/admin/reports/users/pdf
// @access  Private/Admin
export const generateUsersReportPDF = async (req, res) => {
  try {
    const { role, status } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await User.find(query).sort({ createdAt: -1 });

    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="users-report-${Date.now()}.pdf"`);
    
    doc.pipe(res);

    // Title
    doc.fontSize(20).text('Users Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${formatDate(new Date())}`, { align: 'center' });
    doc.moveDown(2);

    // Summary by role
    const buyers = users.filter(u => u.role === 'buyer').length;
    const sellers = users.filter(u => u.role === 'seller').length;
    const vendors = users.filter(u => u.role === 'vendor').length;

    doc.fontSize(16).text('Summary', { underline: true });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Total Users: ${users.length}`);
    doc.text(`Buyers: ${buyers}`);
    doc.text(`Sellers: ${sellers}`);
    doc.text(`Vendors: ${vendors}`);
    doc.moveDown(2);

    // User List
    doc.fontSize(16).text('User Details', { underline: true });
    doc.moveDown();

    users.slice(0, 30).forEach((user, index) => {
      doc.fontSize(10);
      doc.text(`${index + 1}. ${user.name} (${user.role})`);
      doc.fontSize(9);
      doc.text(`   Email: ${user.email} | Phone: ${user.phone || 'N/A'}`);
      doc.text(`   Status: ${user.status} | Verified: ${user.isVerifiedSeller ? 'Yes' : 'No'}`);
      doc.text(`   Joined: ${formatDate(user.createdAt)}`);
      doc.moveDown(0.5);

      if ((index + 1) % 15 === 0 && index < users.length - 1) {
        doc.addPage();
      }
    });

    if (users.length > 30) {
      doc.text(`... and ${users.length - 30} more users`);
    }

    doc.end();
  } catch (error) {
    console.error('Generate users report PDF error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating users report',
        error: error.message
      });
    }
  }
};

// @desc    Generate Users Report (Excel)
// @route   GET /api/admin/reports/users/excel
// @access  Private/Admin
export const generateUsersReportExcel = async (req, res) => {
  try {
    const { role, status } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await User.find(query).sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    worksheet.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Role', key: 'role', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Verified Seller', key: 'verified', width: 15 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Joined Date', key: 'joined', width: 15 }
    ];

    users.forEach(user => {
      worksheet.addRow({
        name: user.name,
        email: user.email,
        phone: user.phone || 'N/A',
        role: user.role,
        status: user.status,
        verified: user.isVerifiedSeller ? 'Yes' : 'No',
        location: user.location?.city || 'N/A',
        joined: formatDate(user.createdAt)
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="users-report-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Generate users report Excel error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating users report',
        error: error.message
      });
    }
  }
};

// @desc    Generate Listings Report (PDF)
// @route   GET /api/admin/reports/listings/pdf
// @access  Private/Admin
export const generateListingsReportPDF = async (req, res) => {
  try {
    const { type, status, startDate, endDate } = req.query;
    
    let animals = [];
    let products = [];

    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
      if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
    }

    // Fetch based on type filter
    if (!type || type === 'animals') {
      const animalQuery = { ...dateQuery };
      if (status) animalQuery.status = status;
      animals = await Animal.find(animalQuery)
        .populate('seller', 'name email')
        .sort({ createdAt: -1 });
    }

    if (!type || type === 'products') {
      const productQuery = { ...dateQuery };
      products = await Product.find(productQuery)
        .populate('vendor', 'name email')
        .sort({ createdAt: -1 });
    }

    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="listings-report-${Date.now()}.pdf"`);
    
    doc.pipe(res);

    doc.fontSize(20).text('Listings Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${formatDate(new Date())}`, { align: 'center' });
    doc.moveDown(2);

    // Summary
    const totalListings = animals.length + products.length;
    const activeAnimals = animals.filter(a => a.status === 'active').length;
    const pendingAnimals = animals.filter(a => a.status === 'pending').length;
    const soldAnimals = animals.filter(a => a.status === 'sold').length;

    doc.fontSize(16).text('Summary', { underline: true });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Total Listings: ${totalListings}`);
    doc.text(`Animals: ${animals.length}`);
    doc.text(`Products: ${products.length}`);
    doc.text(`Active Animals: ${activeAnimals}`);
    doc.text(`Pending Animals: ${pendingAnimals}`);
    doc.text(`Sold Animals: ${soldAnimals}`);
    doc.moveDown(2);

    // Animals Section
    if (animals.length > 0) {
      doc.fontSize(16).text('Animals', { underline: true });
      doc.moveDown();

      animals.slice(0, 15).forEach((animal, index) => {
        doc.fontSize(10);
        doc.text(`${index + 1}. ${animal.category} - ${animal.breed}`, { continued: true });
        doc.text(` - Rs. ${animal.price}`, { align: 'right' });
        doc.fontSize(9);
        doc.text(`   Seller: ${animal.seller?.name || 'N/A'} | Status: ${animal.status}`);
        doc.text(`   Age: ${animal.age} months | Weight: ${animal.weight} kg`);
        doc.text(`   Posted: ${formatDate(animal.createdAt)}`);
        doc.moveDown(0.5);

        if ((index + 1) % 10 === 0 && index < animals.length - 1) {
          doc.addPage();
        }
      });

      if (animals.length > 15) {
        doc.text(`... and ${animals.length - 15} more animals`);
      }
      doc.moveDown(2);
    }

    // Products Section
    if (products.length > 0) {
      if (animals.length > 0) doc.addPage();
      
      doc.fontSize(16).text('Products', { underline: true });
      doc.moveDown();

      products.slice(0, 15).forEach((product, index) => {
        doc.fontSize(10);
        doc.text(`${index + 1}. ${product.name}`, { continued: true });
        doc.text(` - Rs. ${product.price}`, { align: 'right' });
        doc.fontSize(9);
        doc.text(`   Vendor: ${product.vendor?.name || 'N/A'} | Category: ${product.category}`);
        doc.text(`   Stock: ${product.stock} | Posted: ${formatDate(product.createdAt)}`);
        doc.moveDown(0.5);

        if ((index + 1) % 10 === 0 && index < products.length - 1) {
          doc.addPage();
        }
      });

      if (products.length > 15) {
        doc.text(`... and ${products.length - 15} more products`);
      }
    }

    doc.end();
  } catch (error) {
    console.error('Generate listings report PDF error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating listings report',
        error: error.message
      });
    }
  }
};

// @desc    Generate Listings Report (Excel)
// @route   GET /api/admin/reports/listings/excel
// @access  Private/Admin
export const generateListingsReportExcel = async (req, res) => {
  try {
    const { type, status, startDate, endDate } = req.query;
    
    let animals = [];
    let products = [];

    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
      if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
    }

    // Fetch based on type filter
    if (!type || type === 'animals') {
      const animalQuery = { ...dateQuery };
      if (status) animalQuery.status = status;
      animals = await Animal.find(animalQuery)
        .populate('seller', 'name email')
        .sort({ createdAt: -1 });
    }

    if (!type || type === 'products') {
      const productQuery = { ...dateQuery };
      products = await Product.find(productQuery)
        .populate('vendor', 'name email')
        .sort({ createdAt: -1 });
    }

    const workbook = new ExcelJS.Workbook();
    
    // Animals Sheet
    if (animals.length > 0) {
      const animalsSheet = workbook.addWorksheet('Animals');
      animalsSheet.columns = [
        { header: 'Listing ID', key: 'id', width: 15 },
        { header: 'Category', key: 'category', width: 15 },
        { header: 'Breed', key: 'breed', width: 20 },
        { header: 'Age (months)', key: 'age', width: 15 },
        { header: 'Weight (kg)', key: 'weight', width: 15 },
        { header: 'Price (Rs.)', key: 'price', width: 15 },
        { header: 'Seller', key: 'seller', width: 20 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Posted Date', key: 'date', width: 15 }
      ];

      animals.forEach(animal => {
        animalsSheet.addRow({
          id: animal._id.toString().slice(-8),
          category: animal.category,
          breed: animal.breed,
          age: animal.age,
          weight: animal.weight,
          price: animal.price,
          seller: animal.seller?.name || 'N/A',
          status: animal.status,
          date: formatDate(animal.createdAt)
        });
      });
    }

    // Products Sheet
    if (products.length > 0) {
      const productsSheet = workbook.addWorksheet('Products');
      productsSheet.columns = [
        { header: 'Product ID', key: 'id', width: 15 },
        { header: 'Name', key: 'name', width: 30 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Price (Rs.)', key: 'price', width: 15 },
        { header: 'Stock', key: 'stock', width: 12 },
        { header: 'Vendor', key: 'vendor', width: 20 },
        { header: 'Posted Date', key: 'date', width: 15 }
      ];

      products.forEach(product => {
        productsSheet.addRow({
          id: product._id.toString().slice(-8),
          name: product.name,
          category: product.category,
          price: product.price,
          stock: product.stock,
          vendor: product.vendor?.name || 'N/A',
          date: formatDate(product.createdAt)
        });
      });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="listings-report-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Generate listings report Excel error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating listings report',
        error: error.message
      });
    }
  }
};
