import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function migrate() {
  try {
    console.log('Starting migration from test to online_learning_platform...');
    
    // Connect to test database
    const testConn = await mongoose.createConnection(
      `${process.env.MONGO.replace('online_learning_platform', 'test')}`
    ).asPromise();
    
    // Connect to production database
    const prodConn = await mongoose.createConnection(
      process.env.MONGO
    ).asPromise();
    
    // Get collections from test database
    const collections = await testConn.db.listCollections().toArray();
    console.log(`Found ${collections.length} collections to migrate`);
    
    for (const collection of collections) {
      const collectionName = collection.name;
      console.log(`\nMigrating collection: ${collectionName}...`);
      
      try {
        // Get all documents from test collection
        const testCollection = testConn.collection(collectionName);
        const documents = await testCollection.find({}).toArray();
        console.log(`  Found ${documents.length} documents`);
        
        if (documents.length > 0) {
          // Insert into production collection
          const prodCollection = prodConn.collection(collectionName);
          
          // Check if collection already has data
          const existingCount = await prodCollection.countDocuments();
          
          if (existingCount === 0) {
            await prodCollection.insertMany(documents);
            console.log(`  ✅ Successfully migrated ${documents.length} documents`);
          } else {
            console.log(`  ⚠️  Collection already has ${existingCount} documents. Skipping...`);
          }
        }
      } catch (error) {
        console.error(`  ❌ Error migrating ${collectionName}:`, error.message);
      }
    }
    
    console.log('\n✅ Migration completed!');
    await testConn.close();
    await prodConn.close();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

// Run migration
migrate();
