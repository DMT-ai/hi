const initialData = [
  {
    id: 1,
    sentence: "16. In spite of the cost was high, we decided to carry out the project.",
    options: { A: "In spite of", B: "was", C: "to carry out", D: "the" },
    answer: "A",
    explanation: "'In spite of' luôn đi với Cụm danh từ / V-ing. Cần dùng 'Although/Even though' vì phía sau là một mệnh đề (the cost was high)."
  },
  {
    id: 2,
    sentence: "17. If you're not well, you had better to ask Ann to go to the conference instead.",
    options: { A: "well", B: "to ask", C: "to go", D: "instead" },
    answer: "B",
    explanation: "Cấu trúc khuyên bảo: 'had better' + V(nguyên thể không to). Đổi 'to ask' thành 'ask'."
  },
  {
    id: 3,
    sentence: "18. Without operating funds, a firm cannot continue to make business.",
    options: { A: "Without", B: "a", C: "continue", D: "make" },
    answer: "D",
    explanation: "Cụm từ tiếng Anh cố định (Collocation): 'do business' (làm kinh doanh), không dùng 'make business'."
  },
  {
    id: 4,
    sentence: "19. At our company, raises and promotions are based on performance, not on senior.",
    options: { A: "raises", B: "promotions", C: "based", D: "senior" },
    answer: "D",
    explanation: "Ngữ pháp song song và từ loại: Sau giới từ 'on' cần danh từ. 'senior' là tính từ nên đổi thành danh từ 'seniority' (thâm niên)."
  },
  {
    id: 5,
    sentence: "20. The assembly-line workers will be more productive when the company installs the new equipments.",
    options: { A: "assembly-line", B: "productive", C: "installs", D: "equipments" },
    answer: "D",
    explanation: "Danh từ 'equipment' (thiết bị) là danh từ không đếm được nên không bao giờ có dạng số nhiều thêm 's'."
  },
  {
    id: 6,
    sentence: "16. Small businesses often confine theirs operations to a single neighborhood.",
    options: { A: "Small", B: "theirs", C: "to", D: "neighborhood" },
    answer: "B",
    explanation: "'theirs' là đại từ sở hữu đứng độc lập, không đứng trước danh từ 'operations'. Cần dùng tính từ sở hữu 'their'."
  },
  {
    id: 7,
    sentence: "17. Despite of offering them a 20% discount, we didn't get the order.",
    options: { A: "Despite of", B: "a", C: "discount", D: "the order" },
    answer: "A",
    explanation: "Chỉ có 'Despite' hoặc 'In spite of', KHÔNG có cụm từ 'Despite of'."
  },
  {
    id: 8,
    sentence: "18. Computers used to being much bigger than they are today.",
    options: { A: "to being", B: "much", C: "than", D: "are" },
    answer: "A",
    explanation: "Cấu trúc thói quen/trạng thái trong quá khứ: 'used to' + V(nguyên thể). Đổi 'to being' thành 'to be'."
  },
  {
    id: 9,
    sentence: "19. Do you have any previous experiences of this type of work?",
    options: { A: "Do", B: "any", C: "experiences", D: "of" },
    answer: "C",
    explanation: "Từ 'experience' khi mang ý nghĩa 'kinh nghiệm làm việc' là danh từ không đếm được. Đổi thành 'experience'."
  },
  {
    id: 10,
    sentence: "20. Of the three advertising agencies, Dentsu Inc. has had the higher sales.",
    options: { A: "Of", B: "advertising", C: "has", D: "higher" },
    answer: "D",
    explanation: "So sánh nhất vì nhắc đến 3 đối tượng ('Of the three'). Đổi 'higher' thành 'highest'."
  },
  {
    id: 11,
    sentence: "16. This method is not enough good for us to solve the problem.",
    options: { A: "This", B: "enough good", C: "us", D: "to solve" },
    answer: "B",
    explanation: "Vị trí của 'enough': Tính từ/Trạng từ + enough. Đổi 'enough good' thành 'good enough'."
  },
  {
    id: 12,
    sentence: "17. You had better to repeat the main points at the end of your presentation.",
    options: { A: "to repeat", B: "at", C: "of", D: "presentation" },
    answer: "A",
    explanation: "Cấu trúc khuyên bảo: 'had better' + V(nguyên thể không to). Đổi 'to repeat' thành 'repeat'."
  },
  {
    id: 13,
    sentence: "18. In spite of he had a good salary, he was unhappy in his job.",
    options: { A: "In spite of", B: "had", C: "unhappy", D: "his" },
    answer: "A",
    explanation: "'In spite of' không đi với mệnh đề (he had). Cần dùng 'Although/Even though'."
  },
  {
    id: 14,
    sentence: "19. If our plane arrived late, we will miss our meeting with Mr. Paul.",
    options: { A: "our", B: "late", C: "will miss", D: "with" },
    answer: "C",
    explanation: "Mệnh đề If ở thì quá khứ (arrived) -> Đây là câu điều kiện loại 2 diễn tả sự thật không có ở hiện tại. Đổi 'will miss' thành 'would miss'."
  },
  {
    id: 15,
    sentence: "20. I asked if we could have just a little more times to prepare for the meeting.",
    options: { A: "asked if", B: "could have", C: "more times", D: "for the meeting" },
    answer: "C",
    explanation: "'time' mang nghĩa thời gian chung là danh từ không đếm được. Đổi thành 'more time'."
  },
  {
    id: 16,
    sentence: "16. Although the tight deadline, the team managed to finish the report on time.",
    options: { A: "Although", B: "deadline", C: "to finish", D: "on time" },
    answer: "A",
    explanation: "Phía sau là cụm danh từ 'the tight deadline' nên phải dùng 'Despite' hoặc 'In spite of', không dùng 'Although'."
  },
  {
    id: 17,
    sentence: "17. The manager suggested to postpone the meeting until next week.",
    options: { A: "suggested", B: "to postpone", C: "until", D: "next week" },
    answer: "B",
    explanation: "Cấu trúc: 'suggest' + V-ing. Đổi 'to postpone' thành 'postponing'."
  },
  {
    id: 18,
    sentence: "18. The company suffered a significant lose due to poor financial planning.",
    options: { A: "suffered", B: "a", C: "lose", D: "planning" },
    answer: "C",
    explanation: "Sau mạo từ 'a' và tính từ 'significant' cần một danh từ. Đổi động từ 'lose' thành danh từ 'loss' (sự thua lỗ)."
  },
  {
    id: 19,
    sentence: "19. Employees are expected to work efficiently, follow company policies, and being punctual.",
    options: { A: "to work", B: "follow", C: "being", D: "punctual" },
    answer: "C",
    explanation: "Cấu trúc song song (parallelism): to work, (to) follow, and (to) be. Đổi 'being' thành 'be'."
  },
  {
    id: 20,
    sentence: "20. We need more informations before making a final decision.",
    options: { A: "need", B: "informations", C: "before", D: "decision" },
    answer: "B",
    explanation: "'information' (thông tin) là danh từ không đếm được, luôn ở số ít."
  },
  {
    id: 21,
    sentence: "16. This quarter's sales figures are more better than those of last year.",
    options: { A: "sales figures", B: "more better", C: "of", D: "last year" },
    answer: "B",
    explanation: "'better' đã là dạng so sánh hơn của 'good', không dùng cấu trúc kép 'more better'. Đổi thành 'better' hoặc 'much better'."
  },
  {
    id: 22,
    sentence: "17. She was appointed as the head of a finance department last month.",
    options: { A: "appointed", B: "as", C: "a", D: "department" },
    answer: "C",
    explanation: "'finance department' (phòng tài chính) là phòng ban cụ thể và duy nhất trong một công ty -> dùng mạo từ xác định 'the'."
  },
  {
    id: 23,
    sentence: "18. There has been a steady improve in customer satisfaction.",
    options: { A: "There", B: "steady", C: "improve", D: "satisfaction" },
    answer: "C",
    explanation: "Sau mạo từ 'a' và tính từ 'steady' cần danh từ. Đổi động từ 'improve' thành 'improvement'."
  },
  {
    id: 24,
    sentence: "19. Before approving the plan, the manager asked for more advices from the team.",
    options: { A: "approving", B: "for", C: "advices", D: "asked" },
    answer: "C",
    explanation: "'advice' (lời khuyên) là danh từ không đếm được trong tiếng Anh, không thêm 's'."
  },
  {
    id: 25,
    sentence: "20. The report was so detailed that it took too long completing.",
    options: { A: "so", B: "detailed", C: "took", D: "completing" },
    answer: "D",
    explanation: "Cấu trúc diễn tả tốn thời gian: 'It takes/took + (someone) + time + to V'. Đổi 'completing' thành 'to complete'."
  }
];
