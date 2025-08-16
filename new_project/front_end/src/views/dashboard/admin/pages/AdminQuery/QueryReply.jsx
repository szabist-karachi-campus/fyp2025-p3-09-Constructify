import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQueryById, replyToQuery } from "../../../../../api/queryAPIs";
import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import Button from "../../../../../components/general/Button";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import {
  AiOutlineMail,
  AiOutlineClockCircle,
  AiOutlineCheckCircle,
  AiOutlineUser
} from "react-icons/ai";
import { BsCalendar } from "react-icons/bs";

const QueryReply = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQueryById(id)
      .then(response => {
        if (response.query) {
          setQuery(response.query);
        } else {
          throw new Error("Query not found");
        }
      })
      .catch(error => {
        console.error("Failed to fetch query:", error);
        Swal.fire('Error', 'Failed to load query data', 'error');
        navigate('/dashboard/admin/query');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [dispatch, id, navigate]);

  const replySchema = Yup.object().shape({
    replyMessage: Yup.string()
      .required('Reply message is required')
      .min(10, 'Reply must be at least 10 characters')
      .max(2000, 'Reply must be less than 2000 characters')
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const response = await replyToQuery(id, {replyMessage : values.replyMessage});
      if (response.success) {
        Swal.fire({
          title: 'Success!',
          text: 'Reply sent successfully',
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          navigate('/dashboard/admin/query');
        });
      } else {
        throw new Error(response.message || 'Reply failed');
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: 'Error!',
        text: error.message || 'Failed to send reply',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (responded) => {
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
        responded ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
      }`}>
        {responded ? (
          <>
            <AiOutlineCheckCircle className="mr-1" />
            Responded
          </>
        ) : (
          <>
            <AiOutlineClockCircle className="mr-1" />
            Pending
          </>
        )}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-4 md:p-8 bg-teal-50 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="p-4 md:p-8 bg-teal-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-700">Query not found</h2>
          <button
            onClick={() => navigate('/dashboard/admin/query')}
            className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
          >
            Back to Queries
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-teal-600 to-teal-500 px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white">Reply to Query</h1>
            <p className="text-teal-100">Respond to {query.name}'s inquiry</p>
          </div>
          <button
            onClick={() => navigate('/dashboard/admin/query')}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-md transition-colors"
          >
            Back to Queries
          </button>
        </div>

        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800">
                  <AiOutlineUser className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{query.name}</h3>
                  <p className="text-sm text-gray-500">{query.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <BsCalendar className="h-4 w-4" />
                <span>Received: {query.formattedCreatedAt}</span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Status:</span>
                {renderStatusBadge(query.responded)}
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Original Message</h4>
              <p className="text-gray-600 whitespace-pre-line">{query.message}</p>
            </div>
          </div>
        </div>

        <Formik
          initialValues={{ replyMessage: '' }}
          validationSchema={replySchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form>
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Reply
                    </label>
                    <Field
                      name="replyMessage"
                      as="textarea"
                      rows={6}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                      placeholder="Type your response here..."
                    />
                    <ErrorMessage
                      name="replyMessage"
                      component="div"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <AiOutlineMail className="h-4 w-4" />
                    <span>This reply will be sent to {query.email}</span>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/admin/query')}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                  >
                    Cancel
                  </button>
                  <Button
                    type="submit"
                    text={isSubmitting ? 'Sending...' : 'Send Reply'}
                    disabled={isSubmitting}
                    icon={<AiOutlineMail className="mr-2" />}
                    customClasses="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default QueryReply;