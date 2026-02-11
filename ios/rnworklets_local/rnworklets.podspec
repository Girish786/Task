Pod::Spec.new do |s|
  s.name         = "rnworklets"
  s.version      = "1.0.0"
  s.summary      = "Local alias pod providing rnworklets header"
  s.homepage     = "https://example.local"
  s.license      = { :type => 'MIT' }
  s.authors      = { "" => "" }

  s.platforms    = { :ios => "11.0" }
  s.source       = { :path => "." }

  s.source_files = "include/**/*.{h}"
  s.header_mappings_dir = "include"
  s.pod_target_xcconfig = { "DEFINES_MODULE" => "YES" }
  s.requires_arc = true
end
