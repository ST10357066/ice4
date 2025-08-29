import './App.css'
import { useState, useRef, useEffect } from 'react'

interface ProfileData {
  firstName: string
  lastName: string
  email: string
  jobTitle: string
  location: string
  bio: string
  linkedin: string
  github: string
  picture: string
}

function App() {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [errors, setErrors] = useState<Partial<ProfileData>>({})
  const [characterCounts, setCharacterCounts] = useState({
    bio: 0,
    jobTitle: 0,
    location: 0
  })

  const [profileData, setProfileData] = useState<ProfileData>({
    firstName: 'Ndaedzo',
    lastName: 'Austin Mukhuba',
    email: 'ndaedzo@example.com',
    jobTitle: 'Software Developer',
    location: 'Cape Town, South Africa',
    bio: 'Welcome to my personal profile page built with React, TypeScript, Vite, and SWC',
    linkedin: 'https://linkedin.com/in/ndaedzo',
    github: 'https://github.com/ndaedzo',
    picture: '/Profilepicture.jpg'
  })

  const [tempData, setTempData] = useState<ProfileData>(profileData)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  // Validation rules
  const validateField = (field: keyof ProfileData, value: string) => {
    const newErrors = { ...errors }

    switch (field) {
      case 'firstName':
      case 'lastName':
        if (value.trim().length < 2) {
          newErrors[field] = 'Must be at least 2 characters'
        } else if (value.length > 50) {
          newErrors[field] = 'Must be less than 50 characters'
        } else {
          delete newErrors[field]
        }
        break
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          newErrors.email = 'Please enter a valid email address'
        } else {
          delete newErrors.email
        }
        break
      case 'jobTitle':
        if (value.length > 100) {
          newErrors.jobTitle = 'Must be less than 100 characters'
        } else {
          delete newErrors.jobTitle
        }
        break
      case 'location':
        if (value.length > 100) {
          newErrors.location = 'Must be less than 100 characters'
        } else {
          delete newErrors.location
        }
        break
      case 'bio':
        if (value.length > 500) {
          newErrors.bio = 'Must be less than 500 characters'
        } else {
          delete newErrors.bio
        }
        break
      case 'linkedin':
      case 'github':
        if (value && !value.startsWith('http')) {
          newErrors[field] = 'Must be a valid URL starting with http:// or https://'
        } else {
          delete newErrors[field]
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleEdit = () => {
    setTempData(profileData)
    setCharacterCounts({
      bio: profileData.bio.length,
      jobTitle: profileData.jobTitle.length,
      location: profileData.location.length
    })
    setErrors({})
    setIsEditing(true)
  }

  const handleSave = async () => {
    // Validate all fields before saving
    const isValid = Object.keys(tempData).every(field => {
      return validateField(field as keyof ProfileData, tempData[field as keyof ProfileData])
    })

    if (!isValid) {
      return
    }

    setIsLoading(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    setProfileData(tempData)
    setIsEditing(false)
    setIsLoading(false)
  }

  const handleCancel = () => {
    const hasChanges = JSON.stringify(tempData) !== JSON.stringify(profileData)
    if (hasChanges) {
      setShowConfirmDialog(true)
    } else {
      setIsEditing(false)
      setErrors({})
    }
  }

  const confirmCancel = () => {
    setIsEditing(false)
    setShowConfirmDialog(false)
    setErrors({})
  }

  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setTempData(prev => ({
      ...prev,
      [field]: value
    }))

    // Update character counts
    if (['bio', 'jobTitle', 'location'].includes(field)) {
      setCharacterCounts(prev => ({
        ...prev,
        [field]: value.length
      }))
    }

    // Validate field in real-time
    validateField(field, value)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, picture: 'Please select an image file' }))
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, picture: 'Image must be less than 5MB' }))
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setTempData(prev => ({
          ...prev,
          picture: result
        }))
        setErrors(prev => ({ ...prev, picture: undefined }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePictureClick = () => {
    if (isEditing) {
      fileInputRef.current?.click()
    }
  }

  // Drag and drop functionality
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (isEditing) {
      dropZoneRef.current?.classList.add('drag-over')
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    dropZoneRef.current?.classList.remove('drag-over')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    dropZoneRef.current?.classList.remove('drag-over')

    if (isEditing) {
      const files = Array.from(e.dataTransfer.files)
      const imageFile = files.find(file => file.type.startsWith('image/'))

      if (imageFile) {
        const fakeEvent = {
          target: { files: [imageFile] }
        } as React.ChangeEvent<HTMLInputElement>
        handleFileChange(fakeEvent)
      }
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isEditing) return

      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        handleSave()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        handleCancel()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isEditing, tempData])

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div
          className="profile-picture-container"
          ref={dropZoneRef}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <img
            src={isEditing ? tempData.picture : profileData.picture}
            alt={`${profileData.firstName} ${profileData.lastName}`}
            className={`profile-picture ${isEditing ? 'editable' : ''}`}
            onClick={handlePictureClick}
          />
          {isEditing && (
            <div className="picture-overlay">
              <span>Click to change or drag & drop</span>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="edit-section">
            {/* Name Fields */}
            <div className="name-inputs">
              <div className="input-group">
                <input
                  type="text"
                  value={tempData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={`name-input ${errors.firstName ? 'error' : ''}`}
                  placeholder="First Name"
                />
                {errors.firstName && <span className="error-message">{errors.firstName}</span>}
              </div>
              <div className="input-group">
                <input
                  type="text"
                  value={tempData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={`name-input ${errors.lastName ? 'error' : ''}`}
                  placeholder="Last Name"
                />
                {errors.lastName && <span className="error-message">{errors.lastName}</span>}
              </div>
            </div>

            {/* Job Title */}
            <div className="input-group">
              <input
                type="text"
                value={tempData.jobTitle}
                onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                className={`profile-input ${errors.jobTitle ? 'error' : ''}`}
                placeholder="Job Title"
                maxLength={100}
              />
              <div className="input-footer">
                {errors.jobTitle && <span className="error-message">{errors.jobTitle}</span>}
                <span className="character-count">{characterCounts.jobTitle}/100</span>
              </div>
            </div>

            {/* Email */}
            <div className="input-group">
              <input
                type="email"
                value={tempData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`profile-input ${errors.email ? 'error' : ''}`}
                placeholder="Email Address"
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            {/* Location */}
            <div className="input-group">
              <input
                type="text"
                value={tempData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className={`profile-input ${errors.location ? 'error' : ''}`}
                placeholder="Location"
                maxLength={100}
              />
              <div className="input-footer">
                {errors.location && <span className="error-message">{errors.location}</span>}
                <span className="character-count">{characterCounts.location}/100</span>
              </div>
            </div>

            {/* Bio */}
            <div className="input-group">
              <textarea
                value={tempData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className={`profile-textarea ${errors.bio ? 'error' : ''}`}
                placeholder="Tell us about yourself..."
                maxLength={500}
                rows={3}
              />
              <div className="input-footer">
                {errors.bio && <span className="error-message">{errors.bio}</span>}
                <span className={`character-count ${characterCounts.bio > 450 ? 'warning' : ''}`}>
                  {characterCounts.bio}/500
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="social-links-section">
              <h3 className="section-title">Social Links</h3>
              <div className="input-group">
                <input
                  type="url"
                  value={tempData.linkedin}
                  onChange={(e) => handleInputChange('linkedin', e.target.value)}
                  className={`profile-input ${errors.linkedin ? 'error' : ''}`}
                  placeholder="LinkedIn URL"
                />
                {errors.linkedin && <span className="error-message">{errors.linkedin}</span>}
              </div>
              <div className="input-group">
                <input
                  type="url"
                  value={tempData.github}
                  onChange={(e) => handleInputChange('github', e.target.value)}
                  className={`profile-input ${errors.github ? 'error' : ''}`}
                  placeholder="GitHub URL"
                />
                {errors.github && <span className="error-message">{errors.github}</span>}
              </div>
            </div>

            {/* Keyboard shortcuts hint */}
            <div className="keyboard-hint">
              <small>💡 Press <kbd>Ctrl+Enter</kbd> to save, <kbd>Escape</kbd> to cancel</small>
            </div>

            {/* Action buttons */}
            <div className="edit-buttons">
              <button
                onClick={handleSave}
                className="save-btn"
                disabled={isLoading || Object.keys(errors).length > 0}
              >
                {isLoading ? (
                  <>
                    <div className="spinner"></div>
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
              <button onClick={handleCancel} className="cancel-btn" disabled={isLoading}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="profile-name">{profileData.firstName} {profileData.lastName}</h1>
            {profileData.jobTitle && (
              <p className="profile-job-title">{profileData.jobTitle}</p>
            )}
            <button onClick={handleEdit} className="edit-btn">Edit Profile</button>

            {/* Profile details */}
            <div className="profile-details">
              {profileData.email && (
                <div className="detail-item">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{profileData.email}</span>
                </div>
              )}
              {profileData.location && (
                <div className="detail-item">
                  <span className="detail-label">Location:</span>
                  <span className="detail-value">{profileData.location}</span>
                </div>
              )}
              {(profileData.linkedin || profileData.github) && (
                <div className="social-links-display">
                  {profileData.linkedin && (
                    <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className="social-link">
                      LinkedIn
                    </a>
                  )}
                  {profileData.github && (
                    <a href={profileData.github} target="_blank" rel="noopener noreferrer" className="social-link">
                      GitHub
                    </a>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        <p className="profile-description">
          {profileData.bio}
        </p>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Confirmation Dialog */}
        {showConfirmDialog && (
          <div className="confirm-dialog-overlay">
            <div className="confirm-dialog">
              <h3>Discard Changes?</h3>
              <p>You have unsaved changes. Are you sure you want to cancel?</p>
              <div className="confirm-buttons">
                <button onClick={confirmCancel} className="confirm-yes">Yes, Discard</button>
                <button onClick={() => setShowConfirmDialog(false)} className="confirm-no">No, Keep Editing</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
