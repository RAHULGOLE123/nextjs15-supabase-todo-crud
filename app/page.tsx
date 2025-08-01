'use client';

import { useState, useEffect, FormEvent } from 'react';
import { supabase } from "@/lib/supabase";
import toast, { Toaster } from 'react-hot-toast';

interface Student {
  id?: string;
  name: string;
  email: string;
  phone_number: string;
  gender: string;
}

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState<Student>({
    name: '',
    email: '',
    phone_number: '',
    gender: 'Male',
  });
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }
      setStudents(data || []);
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(`Error fetching students: ${error.message}`);
      } else {
        toast.error('An unknown error occurred while fetching students');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone_number) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      
      if (editId) {
        // Update existing student
        const { error } = await supabase
          .from('students')
          .update(formData)
          .eq('id', editId);

        if (error) {
          throw new Error(error.message);
        }
        toast.success('Student updated successfully');
      } else {
        // Create new student
        const { data, error } = await supabase
          .from('students')
          .insert([formData])
          .select();

        if (error) {
          throw new Error(error.message);
        }
        toast.success('Student added successfully');
      }

      await fetchStudents();
      setFormData({ name: '', email: '', phone_number: '', gender: 'Male' });
      setEditId(null);
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(`Operation failed: ${error.message}`);
        console.error('Detailed error:', error);
      } else {
        toast.error('An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student: Student) => {
    setFormData(student);
    setEditId(student.id || null);
  };

  const handleDelete = async (id: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

      if (error) {
        throw new Error(error.message);
      }
      toast.success('Student deleted successfully');
      await fetchStudents();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(`Delete failed: ${error.message}`);
      } else {
        toast.error('An unknown error occurred while deleting');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen p-6 bg-black">
      <Toaster />
      <h1 className="text-2xl font-semibold text-blue-300 mb-6">Student Management</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Form Section */}
        <form onSubmit={handleSubmit} className="w-full lg:w-1/3 bg-black border rounded-lg p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-white">Name*</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md bg-gray-800 text-white"
              placeholder="Enter name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-white">Email*</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md bg-gray-800 text-white"
              placeholder="Enter email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-white">Phone Number*</label>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md bg-gray-800 text-white"
              placeholder="Enter phone number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-white">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md bg-gray-800 text-white"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Processing...' : editId ? 'Update Student' : 'Add Student'}
          </button>
        </form>

        {/* Table Section */}
        <div className="w-full overflow-x-auto">
          {loading && students.length === 0 ? (
            <div className="text-center py-8 text-white">Loading students...</div>
          ) : (
            <table className="min-w-full border text-sm text-left text-white">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="px-4 py-2 font-medium">Email</th>
                  <th className="px-4 py-2 font-medium">Phone</th>
                  <th className="px-4 py-2 font-medium">Gender</th>
                  <th className="px-4 py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-t border-gray-700">
                    <td className="px-4 py-2">{student.name}</td>
                    <td className="px-4 py-2">{student.email}</td>
                    <td className="px-4 py-2">{student.phone_number}</td>
                    <td className="px-4 py-2">{student.gender}</td>
                    <td className="px-4 py-2 space-x-2">
                      <button
                        onClick={() => handleEdit(student)}
                        disabled={loading}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => student.id && handleDelete(student.id)}
                        disabled={loading}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-400">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}