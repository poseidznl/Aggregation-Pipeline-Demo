const mongoose = require('mongoose');

// MongoDB Connection
const MONGODB_URI = 'mongodb://localhost:27017/skillwallet';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('✓ Database connection successful');
  })
  .catch(err => {
    console.error('✗ Database connection failed:', err.message);
    process.exit(1);
  });

// Define Sales Schema
const salesSchema = new mongoose.Schema({
  productName: String,
  category: String,
  price: Number,
  quantity: Number,
  date: { type: Date, default: Date.now }
});

const Sales = mongoose.model('Sales', salesSchema);

// Function to insert sample data
async function insertSampleData() {
  try {
    // Check if data already exists
    const count = await Sales.countDocuments();
    if (count > 0) {
      console.log('✓ Sample data already exists');
      return;
    }

    const sampleData = [
      { productName: 'Laptop', category: 'Electronics', price: 1200, quantity: 2 },
      { productName: 'Phone', category: 'Electronics', price: 800, quantity: 5 },
      { productName: 'Tablet', category: 'Electronics', price: 500, quantity: 3 },
      { productName: 'Monitor', category: 'Electronics', price: 300, quantity: 4 },
      { productName: 'Keyboard', category: 'Electronics', price: 100, quantity: 10 },
      { productName: 'Desk Chair', category: 'Furniture', price: 250, quantity: 2 },
      { productName: 'Office Desk', category: 'Furniture', price: 400, quantity: 1 },
      { productName: 'Bookshelf', category: 'Furniture', price: 180, quantity: 3 },
      { productName: 'Notebook', category: 'Stationery', price: 5, quantity: 50 },
      { productName: 'Pen', category: 'Stationery', price: 1, quantity: 100 }
    ];

    await Sales.insertMany(sampleData);
    console.log('✓ Sample data inserted successfully');
  } catch (err) {
    console.error('✗ Error inserting sample data:', err.message);
  }
}

// Step 3.1: $match Stage - Filter documents
async function matchStageExample() {
  console.log('\n--- Step 3.1: $match Stage ---');
  try {
    const result = await Sales.aggregate([
      { $match: { category: 'Electronics' } }
    ]);
    console.log('Electronics products:');
    console.table(result);
  } catch (err) {
    console.error('Error in $match stage:', err.message);
  }
}

// Step 3.2: $group Stage - Group and aggregate
async function groupStageExample() {
  console.log('\n--- Step 3.2: $group Stage ---');
  try {
    const result = await Sales.aggregate([
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } },
          avgPrice: { $avg: '$price' }
        }
      }
    ]);
    console.log('Grouped by category:');
    console.table(result);
  } catch (err) {
    console.error('Error in $group stage:', err.message);
  }
}

// Step 4.1: $project Stage - Restructure fields
async function projectStageExample() {
  console.log('\n--- Step 4.1: $project Stage ---');
  try {
    const result = await Sales.aggregate([
      {
        $project: {
          productName: 1,
          category: 1,
          totalAmount: { $multiply: ['$price', '$quantity'] }
        }
      }
    ]);
    console.log('Projected fields (productName, category, totalAmount):');
    console.table(result);
  } catch (err) {
    console.error('Error in $project stage:', err.message);
  }
}

// Step 4.2: $sort Stage - Sort results
async function sortStageExample() {
  console.log('\n--- Step 4.2: $sort Stage ---');
  try {
    const result = await Sales.aggregate([
      {
        $project: {
          productName: 1,
          price: 1,
          quantity: 1,
          totalRevenue: { $multiply: ['$price', '$quantity'] }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    console.log('Sorted by total revenue (descending):');
    console.table(result);
  } catch (err) {
    console.error('Error in $sort stage:', err.message);
  }
}

// Step 5.1: Complete Pipeline - Combine all stages
async function completePipelineExample() {
  console.log('\n--- Step 5.1: Complete Aggregation Pipeline ---');
  try {
    const result = await Sales.aggregate([
      // Match: Filter Electronics only
      { $match: { category: 'Electronics' } },
      // Group: Group by category and calculate totals
      {
        $group: {
          _id: '$category',
          products: { $push: '$productName' },
          totalProducts: { $sum: 1 },
          totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } },
          avgPrice: { $avg: '$price' }
        }
      },
      // Project: Select specific fields
      {
        $project: {
          _id: 1,
          products: 1,
          totalProducts: 1,
          totalRevenue: { $round: ['$totalRevenue', 2] },
          avgPrice: { $round: ['$avgPrice', 2] }
        }
      },
      // Sort: Sort by total revenue descending
      { $sort: { totalRevenue: -1 } }
    ]);
    console.log('Complete pipeline result:');
    console.table(result);
  } catch (err) {
    console.error('Error in complete pipeline:', err.message);
  }
}

// Advanced: Multi-level aggregation
async function advancedPipelineExample() {
  console.log('\n--- Advanced: Multi-level Aggregation ---');
  try {
    const result = await Sales.aggregate([
      {
        $group: {
          _id: '$category',
          products: {
            $push: {
              name: '$productName',
              revenue: { $multiply: ['$price', '$quantity'] }
            }
          },
          categoryTotalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } }
        }
      },
      {
        $project: {
          _id: 1,
          categoryTotalRevenue: { $round: ['$categoryTotalRevenue', 2] },
          productCount: { $size: '$products' },
          topProduct: { $arrayElemAt: [{ $sortArray: { input: '$products', sortBy: { revenue: -1 } } }, 0] }
        }
      },
      { $sort: { categoryTotalRevenue: -1 } }
    ]);
    console.log('Advanced aggregation (top product per category):');
    console.table(result);
  } catch (err) {
    console.error('Error in advanced pipeline:', err.message);
  }
}

// Main execution
async function main() {
  try {
    // Insert sample data
    await insertSampleData();

    // Display all documents
    console.log('\n--- All Sales Data ---');
    const allData = await Sales.find();
    console.table(allData);

    // Run all aggregation examples
    await matchStageExample();
    await groupStageExample();
    await projectStageExample();
    await sortStageExample();
    await completePipelineExample();
    await advancedPipelineExample();

    console.log('\n✓ All aggregation operations completed successfully!');
  } catch (err) {
    console.error('Error in main execution:', err.message);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the application
main();
