-- =============================================================================
-- Remove promessas de simulados ainda não entregues
-- =============================================================================
-- Enquanto não houver páginas, questões e tentativas, o catálogo não deve
-- anunciar simulados. O campo mock_count permanece no schema para a futura
-- entrega, mas fica zerado até existir conteúdo publicado de verdade.
-- =============================================================================

update public.products
set
  mock_count = 0,
  includes = case
    when jsonb_typeof(includes) = 'array' then coalesce(
      (
        select jsonb_agg(entry)
        from jsonb_array_elements_text(includes) as item(entry)
        where entry !~* 'simulad'
      ),
      '[]'::jsonb
    )
    else includes
  end
where mock_count <> 0
   or (
     jsonb_typeof(includes) = 'array'
     and includes::text ~* 'simulad'
   );

update public.exams
set description = regexp_replace(description, '\s*e simulados', '', 'gi')
where description ~* 'simulad';
