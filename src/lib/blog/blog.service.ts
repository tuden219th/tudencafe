import fs from "fs";
import path from "path";
import matter from "gray-matter";



const blogDirectory = path.join(
  process.cwd(),
  "src/content/blog"
);



export async function getBlogPost(slug:string) {


  // 1. Tìm bài Markdown trước

  const filePath = path.join(
    blogDirectory,
    `${slug}.md`
  );


  if(fs.existsSync(filePath)){

    const fileContent = fs.readFileSync(
      filePath,
      "utf8"
    );


    const {data, content} = matter(fileContent);


    return {
      ...data,
      content,
      source:"markdown"
    };

  }



  // 2. Nếu không có Markdown thì lấy Supabase

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const { getPostBySlug } = await import("@/lib/blog/blog.repository");
  const post = await getPostBySlug(slug);


  if(post){

    return {
      ...post,
      source:"supabase"
    };

  }


  return null;

}
