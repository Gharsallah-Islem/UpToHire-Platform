
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Experience, Education } from "@/utils/types";
import { v4 as uuidv4 } from 'uuid';

const ProfileForm = ({ user, onSave }: { user?: User | null, onSave?: () => void }) => {
  // Use existing user data or create blank form
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: user?.skills || [],
    experience: user?.experience || [],
    education: user?.education || [],
    profileImage: user?.profileImage || '',
    resumeUrl: user?.resumeUrl || '',
  });

  const [newSkill, setNewSkill] = useState('');
  
  // Use the proper Experience type from types.ts
  const [newExperience, setNewExperience] = useState<Partial<Experience>>({
    id: '',
    company: '',
    position: '',
    startDate: '',
    endDate: '',
    description: '',
    current: false
  });
  
  // Use the proper Education type from types.ts
  const [newEducation, setNewEducation] = useState<Partial<Education>>({
    id: '',
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    current: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() !== '' && !formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleExperienceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewExperience((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddExperience = () => {
    if (newExperience.company && newExperience.position) {
      const experienceWithId = {
        ...newExperience,
        id: uuidv4(),
        current: newExperience.current || false,
      } as Experience;
      
      setFormData((prev) => ({
        ...prev,
        experience: [...prev.experience, experienceWithId],
      }));
      
      setNewExperience({
        id: '',
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        description: '',
        current: false
      });
    }
  };

  const handleRemoveExperience = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
  };

  const handleEducationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewEducation((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddEducation = () => {
    if (newEducation.institution && newEducation.degree) {
      const educationWithId = {
        ...newEducation,
        id: uuidv4(),
        field: newEducation.field || '',
        current: newEducation.current || false,
      } as Education;
      
      setFormData((prev) => ({
        ...prev,
        education: [...prev.education, educationWithId],
      }));
      
      setNewEducation({
        id: '',
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        current: false
      });
    }
  };

  const handleRemoveEducation = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (user && user.id) {
      // Update existing user
      const updatedUser: User = {
        ...user,
        ...formData,
      };
      // Use the correct functions from localData.ts
      // If you implement these functions, use them here
      console.log("Updated user:", updatedUser);
    } else {
      // Create new user with a generated ID
      const newUser: User = {
        id: uuidv4(),
        password: "password123", // Default password for testing
        ...formData,
      };
      // Use the correct functions from localData.ts
      // If you implement these functions, use them here
      console.log("New user:", newUser);
    }
    
    if (onSave) onSave();
  };

  return (
    <Card className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Personal Information */}
        <div>
          <Label htmlFor="name">Name</Label>
          <Input type="text" id="name" name="name" value={formData.name} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input type="email" id="email" name="email" value={formData.email} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input type="tel" id="phone" name="phone" value={formData.phone || ''} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input type="text" id="location" name="location" value={formData.location || ''} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" name="bio" value={formData.bio || ''} onChange={handleChange} />
        </div>

        {/* Skills */}
        <div>
          <Label>Skills</Label>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Add a skill"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddSkill}>
              Add Skill
            </Button>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.skills.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
                <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveSkill(skill)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div>
          <Label>Experience</Label>
          <div className="flex flex-col gap-2">
            <Input
              type="text"
              placeholder="Position"
              name="position"
              value={newExperience.position || ''}
              onChange={handleExperienceChange}
            />
            <Input
              type="text"
              placeholder="Company"
              name="company"
              value={newExperience.company || ''}
              onChange={handleExperienceChange}
            />
            <Input
              type="date"
              placeholder="Start Date"
              name="startDate"
              value={newExperience.startDate || ''}
              onChange={handleExperienceChange}
            />
            <Input
              type="date"
              placeholder="End Date"
              name="endDate"
              value={newExperience.endDate || ''}
              onChange={handleExperienceChange}
            />
            <Textarea
              placeholder="Description"
              name="description"
              value={newExperience.description || ''}
              onChange={handleExperienceChange}
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddExperience}>
              Add Experience
            </Button>
          </div>
          <div className="mt-2">
            {formData.experience.map((exp) => (
              <Card key={exp.id} className="mb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{exp.position}</h3>
                    <p className="text-sm text-muted-foreground">{exp.company}</p>
                    <p className="text-sm text-muted-foreground">
                      {exp.startDate} - {exp.endDate}
                    </p>
                    <p className="text-sm">{exp.description}</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveExperience(exp.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Education */}
        <div>
          <Label>Education</Label>
          <div className="flex flex-col gap-2">
            <Input
              type="text"
              placeholder="Institution"
              name="institution"
              value={newEducation.institution || ''}
              onChange={handleEducationChange}
            />
            <Input
              type="text"
              placeholder="Degree"
              name="degree"
              value={newEducation.degree || ''}
              onChange={handleEducationChange}
            />
            <Input
              type="text"
              placeholder="Field"
              name="field"
              value={newEducation.field || ''}
              onChange={handleEducationChange}
            />
            <Input
              type="date"
              placeholder="Start Date"
              name="startDate"
              value={newEducation.startDate || ''}
              onChange={handleEducationChange}
            />
            <Input
              type="date"
              placeholder="End Date"
              name="endDate"
              value={newEducation.endDate || ''}
              onChange={handleEducationChange}
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddEducation}>
              Add Education
            </Button>
          </div>
          <div className="mt-2">
            {formData.education.map((edu) => (
              <Card key={edu.id} className="mb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{edu.institution}</h3>
                    <p className="text-sm text-muted-foreground">{edu.degree}</p>
                    <p className="text-sm text-muted-foreground">{edu.field}</p>
                    <p className="text-sm text-muted-foreground">
                      {edu.startDate} - {edu.endDate}
                    </p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveEducation(edu.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Profile Image and Resume URL */}
        <div>
          <Label htmlFor="profileImage">Profile Image URL</Label>
          <Input
            type="url"
            id="profileImage"
            name="profileImage"
            value={formData.profileImage || ''}
            onChange={handleChange}
          />
        </div>
        <div>
          <Label htmlFor="resumeUrl">Resume URL</Label>
          <Input
            type="url"
            id="resumeUrl"
            name="resumeUrl"
            value={formData.resumeUrl || ''}
            onChange={handleChange}
          />
        </div>

        <Button type="submit">Save Profile</Button>
      </form>
    </Card>
  );
};

export default ProfileForm;
