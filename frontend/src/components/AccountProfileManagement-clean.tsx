// Clean avatar upload mutation to replace the problematic section
const uploadAvatarClean = useMutation({
  mutationFn: async (file: File) => {
    console.log('🔍 Uploading avatar:', file.name);
    console.log('🔍 File type:', file.type);
    console.log('🔍 File size:', file.size);
    setUploadingImage(true);
    
    try {
      const formData = new FormData();
      formData.append('profile_image', file);
      
      // Debug FormData contents
      console.log('🔍 FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(`  ${key}:`, value);
      }
      
      const response = await fetch('http://localhost:3002/api/users/me/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          // Don't set Content-Type for FormData - browser sets it automatically with boundary
        },
        body: formData
      });
      
      console.log('🔍 Avatar upload response:', response);
      console.log('🔍 Response status:', response.status);
      
      if (!response.ok) {
        const error = await response.text();
        console.log('🔍 Avatar upload failed:', error);
        throw new Error(error || 'Upload failed');
      }
      
      const result = await response.json();
      console.log('🔍 Avatar upload success:', result);
      return result;
    } catch (error) {
      console.log('🔍 Avatar upload error:', error);
      throw error;
    } finally {
      setUploadingImage(false);
      setSelectedImage(null);
    }
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    toast({
      title: "Avatar Updated",
      description: "Your profile picture has been updated successfully.",
    });
  },
  onError: (error: any) => {
    console.log('🔍 Avatar upload error:', error);
    toast({
      title: "Upload Failed",
      description: error.message || 'Failed to upload image',
      variant: "destructive",
    });
  }
});

export { uploadAvatarClean };
