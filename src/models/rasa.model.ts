export interface RasaModel {
  text: string
  attachment?: {
    type:
      | 'toy_list'
      | 'single_toy'
      | 'type_list'
      | 'age_group_list'
      | 'target_group_list'
      | 'simple_list'
      | 'create_reservation'
    data: any
  }
}