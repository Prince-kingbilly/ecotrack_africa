// Test Badge import
try {
  console.log('Testing Badge import...');
  const { Badge, IBadge } = await import('./src/models/Badge.js');
  console.log('✅ Badge and IBadge imported successfully!');
  console.log('Badge model:', typeof Badge);
  console.log('IBadge interface:', typeof IBadge);
} catch (error) {
  console.error('❌ Badge import error:', error.message);
}
