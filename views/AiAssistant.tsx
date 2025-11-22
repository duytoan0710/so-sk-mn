
import React, { useState, useCallback } from 'react';
import { getHealthAdvice } from '../services/geminiService';

const AiAssistant: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const advice = await getHealthAdvice(prompt);
      setResponse(advice);
    } catch (err) {
      setError('An unexpected error occurred. Please check the console.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  return (
    <section>
      <h2 className="text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2 mb-6 flex items-center gap-3">
        <i className="fa-solid fa-robot"></i>
        Trợ lý Sức khỏe AI
      </h2>
      <div className="bg-fuchsia-50 p-4 rounded-lg border border-fuchsia-200">
        <p className="text-sm text-fuchsia-800 mb-4">
          Đặt câu hỏi về sức khỏe thông thường của trẻ (ví dụ: "Làm gì khi trẻ bị sốt nhẹ?" hoặc "Dấu hiệu của bệnh tay chân miệng là gì?").
          <br/>
          <strong className="font-semibold">Lưu ý quan trọng:</strong> Trợ lý AI chỉ cung cấp thông tin tham khảo, không thay thế cho chẩn đoán của bác sĩ.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Nhập câu hỏi của bạn ở đây..."
              rows={4}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500 sm:text-sm"
              disabled={isLoading}
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-fuchsia-600 hover:bg-fuchsia-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-fuchsia-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang xử lý...
                </>
              ) : (
                'Gửi câu hỏi'
              )}
            </button>
          </div>
        </form>
      </div>

      {(response || error) && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Câu trả lời từ AI:</h3>
          <div className="bg-white border p-4 rounded-md prose prose-sm max-w-none">
            {error && <p className="text-red-600">{error}</p>}
            {response && <div dangerouslySetInnerHTML={{ __html: response.replace(/\n/g, '<br />') }} />}
          </div>
        </div>
      )}
    </section>
  );
};

export default AiAssistant;
