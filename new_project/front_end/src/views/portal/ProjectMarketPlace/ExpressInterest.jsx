import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AiOutlineArrowLeft, AiOutlineDollar, AiOutlineCalendar } from 'react-icons/ai';
import Swal from 'sweetalert2';
import { fetchPublicProject, submitBid } from '../../../api/projectAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';

const ExpressInterest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicProject(id);
        
        if (response.success) {
          setProject(response.project);
        } else {
          throw new Error(response.message || 'Failed to fetch project');
        }
      } catch (error) {
        console.error("Failed to fetch project:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await submitBid(id, {
        bidAmount,
        message
      });

      if (response.success) {
         Swal.fire({
              icon: 'success',
              title: 'Success!',
              text: response.message || 'Project bid successfull!',
          })
      } else {
        throw new Error(response.message || 'Failed to submit bid');
      }
    } catch (error) {
      console.error("Failed to submit bid:", error);
      setSubmitError(error.message);
      Swal.fire({
        title: 'Error!',
        text: "Issue while bitting to project, make sure you are logged in as company and don't own this project.",
        icon: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Project</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Project Not Found</h2>
          <p className="text-gray-700 mb-4">The project you're looking for doesn't exist or may have been removed.</p>
          <button 
            onClick={() => navigate('/projects')}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Browse Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <WebHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-teal-600 hover:text-teal-800"
          >
            <AiOutlineArrowLeft className="mr-1" /> Back to Project
          </button>
        </div>

        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 md:p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Express Interest in {project.name}</h1>
            <p className="text-gray-600 mb-6">Submit your bid for this project. The project owner will be notified.</p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Project Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <AiOutlineDollar className="text-teal-600 mr-2" />
                  <span className="text-gray-700">Estimated Budget: {project.estimatedCost ? `$${project.estimatedCost.toLocaleString()}` : 'Not specified'}</span>
                </div>
                <div className="flex items-center">
                  <AiOutlineCalendar className="text-teal-600 mr-2" />
                  <span className="text-gray-700">Posted: {new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label htmlFor="bidAmount" className="block text-gray-700 font-medium mb-2">
                  Your Bid Amount (USD)
                </label>
                <input
                  type="number"
                  id="bidAmount"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter your bid amount"
                  required
                />
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-gray-700 font-medium mb-2">
                  Message to Project Owner
                </label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows="5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Tell the project owner about your interest, experience, and why you're a good fit..."
                  required
                />
              </div>

              {submitError && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Bid'}
              </button>
            </form>
          </div>
        </div>
      </main>

      <WebFooter />
    </div>
  );
};

export default ExpressInterest;