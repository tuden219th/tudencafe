import PostEditor from "@/components/admin/posts/PostEditor";
export default async function NewPost({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  return <PostEditor key={id || "new"} id={id} />;
}
