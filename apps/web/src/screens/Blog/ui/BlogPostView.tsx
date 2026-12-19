"use client";

import React, { useMemo } from "react";
import { Box, Container, Heading, Text, VStack, HStack, Separator, Flex } from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import type { BlogPost } from "@/shared/api/firebase/types";
import { LucideCalendar, LucideUser, LucideChevronRight, LucideClock, LucideArrowRight } from "lucide-react";
import Link from "next/link";
import ResponsiveImage from "@shared/components/Image/ResponsiveImage";
import { ImageRevealSkeleton } from "@shared/components/Image/ImageReveal";
import { useImageReveal } from "@shared/components/Image/useImageReveal";

interface BlogPostViewProps {
  post: BlogPost;
}

const BLOG_DATE_FORMATTER = new Intl.DateTimeFormat("es-ES", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatBlogDate(dateStr: string): string {
  try {
    return BLOG_DATE_FORMATTER.format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

/**
 * @component BlogPostView
 * @description Premium reading experience for blog articles.
 */
const BlogPostView: React.FC<BlogPostViewProps> = ({ post }) => {
  // La portada destacada se revela cuando termina de cargar.
  const { loaded, onLoad, reveal } = useImageReveal();
  const formattedDate = useMemo(() => formatBlogDate(post.date), [post.date]);

  // Estimate reading time
  const wordsPerMinute = 200;
  const wordCount = post.content.split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / wordsPerMinute);

  return (
    <Box as="article" py={{ base: "8", md: "20" }}>
      <Container maxW="pageNarrow">
        <VStack align="flex-start" gap="8" w="full">
          {/* Breadcrumbs */}
          <HStack gap="2" color="text.muted" fontSize="sm">
             <Link href="/">Inicio</Link>
             <LucideChevronRight size={14} />
             <Link href="/blog">Blog</Link>
             <LucideChevronRight size={14} />
             <Text color="text.accent" fontWeight="500" lineClamp={1}>{post.title}</Text>
          </HStack>

          {/* Header */}
          <VStack align="flex-start" gap="6" w="full">
            <HStack gap="4">
              {post.tags.map(tag => (
                <Badge key={tag} variant="neutral" px="4" borderRadius="full">
                  {tag}
                </Badge>
              ))}
            </HStack>
            
            <Heading 
              as="h1" 
              fontSize={{ base: "3xl", md: "5xl" }} 
              color="text.heading" 
              lineHeight="1.2"
              fontWeight="700"
            >
              {post.title}
            </Heading>

            <HStack color="text.muted" fontSize="md" gap="8" wrap="wrap">
              <HStack gap="2">
                <LucideUser size={18} />
                <Text fontWeight="600">{post.author}</Text>
              </HStack>
              <HStack gap="2">
                <LucideCalendar size={18} />
                <Text>{formattedDate}</Text>
              </HStack>
              <HStack gap="2">
                <LucideClock size={18} />
                <Text>{readingTime} min de lectura</Text>
              </HStack>
            </HStack>
          </VStack>

          {/* Featured Image */}
          <Box 
            w="full" 
            h={{ base: "18.75rem", md: "31.25rem" }}
            borderRadius="modal" 
            overflow="hidden" 
            boxShadow="md"
            border="1px solid"
            borderColor="border.default"
          >
            <Box position="relative" w="full" h="full">
              <ImageRevealSkeleton loaded={loaded} />
              <Box position="absolute" inset={0} {...reveal}>
                <ResponsiveImage 
                  src={post.image} 
                  alt={post.title} 
                  w="full" 
                  h="full" 
                  objectFit="cover" 
                  loading="eager"
                  onLoad={onLoad}
                />
              </Box>
            </Box>
          </Box>

          {/* Content with optimized typography */}
          <Box 
            w="full" 
            color="text.body" 
            fontSize={{ base: "lg", md: "xl" }}
            lineHeight="1.618" // Phi line-height for readability
            css={{
              "& h2": {
                fontSize: "2xl",
                fontWeight: "700",
                color: "text.heading",
                mt: "14",
                mb: "6",
              },
              "& h3": {
                fontSize: "xl",
                fontWeight: "bold",
                color: "text.heading",
                mt: "8",
                mb: "4",
              },
              "& p": {
                mb: "6",
              },
              "& blockquote": {
                borderLeft: "4px solid",
                borderColor: "text.accent",
                pl: "6",
                fontStyle: "italic",
                color: "text.heading",
                bg: "bg.subtle",
                py: "6",
                borderRadius: "md",
                my: "8",
              }
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <Separator borderColor="border.default" my="14" />

          {/* Footer of the article */}
          <Flex w="full" justify="space-between" align="center">
            <HStack gap="4">
               <Text fontWeight="bold" color="text.heading">Compartir:</Text>
               {/* Simplified social sharing */}
               <Box p="2" borderRadius="full" border="1px solid" borderColor="border.default" _hover={{ bg: "bg.subtle" }} cursor="pointer" transition="background-color 0.3s ease, color 0.3s ease">
                 <LucideArrowRight size={18} />
               </Box>
            </HStack>
            <Link href="/blog">
               <Text color="text.accent" fontWeight="bold" _hover={{ textDecoration: "underline" }}>
                 ← Volver al blog
               </Text>
            </Link>
          </Flex>
        </VStack>
      </Container>
    </Box>
  );
};

export default BlogPostView;
