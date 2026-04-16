// Test individual imports
try {
  console.log('Testing imports...');
  
  // Test Reward import first
  const { Reward, IReward } = await import('./src/models/Reward.js');
  console.log('✅ Reward and IReward imported');
  
  // Test Badge import from Reward
  const { Badge, IBadge } = await import('./src/models/Reward.js');
  console.log('✅ Badge and IBadge imported');
  
  console.log('✅ All imports successful!');
} catch (error) {
  console.error('❌ Import error:', error.message);
}
